# Firefox Add-ons (AMO) — submission checklist

Dashboard: https://addons.mozilla.org/developers/
Free. Every add-on is signed by Mozilla at submission; release Firefox refuses
an unsigned build, so this is the only way to distribute it properly.

**Upload**: `pod-item-links-0.3.0.xpi` (this folder). Byte-identical to the
Chromium zip — only the extension differs.

## Submission flow

- **Distribution**: *On this site* (listed on AMO).
- **Add-on id**: comes from the package —
  `pod-item-links@lokati-overlay`. Keep it stable across versions.
- **Minimum Firefox version**: 113, set by `strict_min_version` in the
  manifest. The codec needs `CompressionStream('deflate-raw')`, added in 113.

## Listing fields

- **Name**: Path of Dust Item Links
- **Summary** (≤250 chars):
  `Path of Dust item links in Twitch chat become the item's name — hover to see its full stats, Path of Exile style.`
- **Description**: paste the detailed description from `../../STORE.md`.
- **Categories** (AMO takes up to 3): Games & Entertainment (primary);
  Social & Communication; Photos, Music & Videos — the last one is where
  Twitch-related add-ons get browsed. Not Appearance: that category is themes
  and UI restyling.
- **License**: **MIT** — pick "MIT License" from AMO's dropdown so it matches
  the `LICENSE` file in the repo root. The name in that file's copyright line
  is the publisher of record; correct it if it is not how you want to be
  credited.
- **Data collection**: the manifest declares
  `data_collection_permissions: { "required": ["none"] }` — AMO's validator
  rejects the upload without that property. The submission form's data
  questions must match it: no data collected.
- **Privacy policy**: optional here; the extension collects nothing.
- **Screenshots**: optional but worth adding — put them in `screenshots/`.

## Source code

AMO requires a source upload only when the submitted code is minified,
obfuscated, or generated. This package ships readable sources, so no source
upload is needed. If a reviewer asks anyway, `build.py` reproduces the exact
artifact from the files in the repo.
