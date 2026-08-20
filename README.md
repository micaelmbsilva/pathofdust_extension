# Path of Dust Item Links — browser extension

Path of Dust item links in Twitch chat render as the item's name — a colored
`[Ascended Hood]`-style link, Path of Exile fashion — and hovering shows the
item's full stats card. One folder serves every Chromium browser (Chrome,
Edge, Brave, Opera, Vivaldi) and Firefox 113+ (Manifest V3, content-script only — no background worker, no storage, no
data collection). If a link's payload can't be decoded, the raw URL stays
visible; clicking always navigates to the game site as usual.

## Browsers

One package, every target except Safari. The extension uses no `chrome.*` /
`browser.*` APIs at all — content scripts only — so the same MV3 folder loads
unchanged on Chromium and Gecko.

| Browser | Load unpacked | Publish |
| --- | --- | --- |
| Chrome | `chrome://extensions` → Developer mode → *Load unpacked* | Web Store: upload the zip |
| Edge | `edge://extensions` → Developer mode → *Load unpacked* | Partner Center: same zip |
| Brave / Vivaldi / Opera | same as Chrome (`brave://`, `vivaldi://`, `opera://extensions`) | Opera add-ons: same zip |
| Firefox 113+ | `about:debugging#/runtime/this-firefox` → *Load Temporary Add-on* → pick `manifest.json` | AMO: upload the `.xpi` |

Notes:

- Chromium warns `Unrecognized manifest key 'browser_specific_settings'` when
  loading unpacked. Harmless — that key is the Firefox add-on id, and the
  stores accept it.
- Firefox 113 is the floor (`strict_min_version`): the codec needs
  `CompressionStream('deflate-raw')`, which landed there. Enforced by the
  manifest, so older Firefox refuses to install rather than failing at runtime.
- An unsigned `.xpi` only installs in Firefox Developer Edition / Nightly with
  `xpinstall.signatures.required=false`, or temporarily via `about:debugging`.
  Release Firefox needs the AMO-signed build.

## Build

`.xpi` is the same zip under another extension — nothing is browser-specific:

```bash
python build.py
```

`build.py` writes both artifacts. Do not build the zip with PowerShell's
`Compress-Archive` — it can emit entries the Chrome Web Store uploader reads as
"No manifest found in package".

Chrome's *Pack extension* also emits `pod_chat_extension.crx` + `.pem`. The
`.crx` is for self-hosting only (stores want the zip); the `.pem` is the
private signing key that fixes the extension id — keep it, never commit it.

Store listing copy, permission justification, and the privacy answers live in
`STORE.md`; `store/<chrome|edge|opera|firefox>/` holds each store's upload
artifact, its own checklist, and a `screenshots/` folder to fill.

## How links are made

The Path of Dust Desktop app's Bag → **Share** button copies the usual
chat-ready line plus a link like:

```
https://adventure.lokati.net/characters/<login>#pod-item=1.<payload>
```

Without the extension, clicking it just opens the game site. With the
extension, hovering it in Twitch chat shows the item card — the item's data
travels inside the link itself, so the card renders instantly, needs no login
or fetch, and stays accurate even after the item is re-crafted or
disenchanted.

## Payload contract (`#pod-item=`)

This is the wire format any producer (the desktop app today; possibly the game
site itself later) must emit. Canonical codec: `shared/item-codec.js` — an
export-free script that attaches `globalThis.PodItemCodec`, so the same file
runs as a content script, a classic `<script>`, and an ES module import
(`lokati_overlay/item-codec.js` and `lokati_overlay/extension/shared/item-codec.js`
are byte-identical copies, enforced by the tests).

```
payload := <version> "." base64url( deflate-raw( utf8( JSON(body) ) ) )
```

- `<version>` is `1` or `2`; unknown versions must be rejected, not guessed at.
- `base64url`: standard base64 with `+`→`-`, `/`→`_`, padding stripped.
- `deflate-raw`: raw DEFLATE stream, no zlib/gzip header (JS
  `CompressionStream('deflate-raw')`; Rust `flate2` with a raw encoder).

Both versions carry the same compact item; they differ only in how the body is
written. Version 1 is the object below verbatim. Version 2 is a **positional
array** of the same fields with the strings both ends already know replaced by
table indexes — roughly 40% shorter on a fully loaded item, which is what keeps
a maxed elemental item's share line inside Twitch's 500-character cap without
dropping any of its mods.

Producers should emit version 1 while it fits, since extensions published before
version 2 existed only match `1.` links, and fall back to version 2 when it
doesn't (this is what the desktop app's Share button does).

Compact item JSON (version 1 body, and what `decodeItem` returns for both):

```jsonc
{
  "n": "Ascended Hood",          // name
  "s": "helm",                   // slot, lowercase
  "t": 17,                       // item tier number
  "q": "Quality 92%",            // quality text ("Perfect Quality", "Sacred", …)
  "p": "+80 dps",                // primary stat line
  "im": ["Sacred: +224% splash damage"],       // implicit lines
  "m": [["+50% dmg dealt", 45, 0]],            // mods: [text, roll % | null, crit 1|0]
  "f": { "sa": 1 }               // flags, present only when set: sa=sacred, un=unique, kr=krangled
}
```

Version 2 body:

```jsonc
[
  "Ascended Hood",               // name, or null when absent
  1,                             // slot: index into ["weapon","helm","body","gloves","boots"],
                                 //   or the literal string if it isn't one of them
  17,                            // item tier number
  92,                            // quality: the number from "Quality <n>%",
                                 //   or the literal string ("Perfect Quality", "Sacred", …)
  "+80 dps",                     // primary stat line
  ["Sacred: +224% splash damage"],           // implicit lines, verbatim
  [[3, "+50%", 45]],             // mods: [label index, value token, roll % | null, 1 if crit]
                                 //   label index null => element 1 is the whole mod text
  1                              // flag bits: 1=sacred, 2=unique, 4=krangled
]
```

`null` means "field absent" — no compact-item field is ever legitimately null,
so the decoder restores exactly the keys the item had. The label table is the
`label` field of the game's `affix_def()`, in its order; a label the table
doesn't have (the game added or reworded one) is stored as literal text, so a
stale table costs bytes, never information.

Roll tiers (T1–T8 badges) are derived by the card from the roll %, same
thresholds as the desktop app: T1 ≥95, T2 ≥90, T3 ≥75, T4 ≥50, T5 ≥35, T6 ≥25,
T7 ≥15, else T8; gold above 90.

## Tests

```
node --test
```

Covers codec roundtrip for both versions (including unknown labels), worst-case
payload length, the maxed-item share line fitting Twitch's 500-char message cap,
link ↔ regex agreement, version rejection, and overlay-copy identity.
