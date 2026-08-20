# Store submission notes

Shared copy and policy answers for every store. Per-store folders under
`store/` hold the upload artifact, that store's own checklist
(`store/<name>/listing.md`), a `screenshots/` folder to fill, and any asset
only that store demands (Edge's 300x300 logo). `python build.py` regenerates
the artifacts and refreshes every folder; the `listing.md` files are
hand-written and never overwritten.

| Folder | Upload | Fee | Notes |
| --- | --- | --- | --- |
| `store/chrome` | `.zip` | $5 one-time | Screenshot required, 1280x800 |
| `store/edge` | `.zip` | free | 300x300 store logo required, included |
| `store/opera` | `.zip` | free | Slowest review; hand-checked |
| `store/firefox` | `.xpi` | free | Must pick a license at submission |

Brave and Vivaldi install from the Chrome listing — nothing to submit.

Upload artifact: `pod-item-links-<version>.zip` for Chrome / Edge / Opera,
`pod-item-links-<version>.xpi` (same bytes) for Firefox AMO. Rebuild both with
the commands in README.md after any source change — the store rejects a zip
whose `manifest.json` version matches an already-published one, so bump
`version` in `manifest.json` first.

Never upload `pod_chat_extension.pem` or `.crx`. The `.pem` is the local
signing key for self-hosted `.crx` builds only; each store re-signs the upload
with its own key and assigns the published extension id.

## Listing copy

**Name**: Path of Dust Item Links

**Short description** (≤132 chars, mirrors `manifest.description`):

> Path of Dust item links in Twitch chat become the item's name — hover to see its full stats, Path of Exile style.

**Detailed description**:

> Path of Dust players share items in Twitch chat as long, unreadable URLs.
> This extension turns each one into a colored `[Ascended Hood]`-style link and
> shows the item's full stats card when you hover it — name, slot, tier,
> quality, implicits, and every mod with its roll percentage and T1–T8 tier
> badge.
>
> The item's data travels inside the link itself, so the card renders instantly
> with no login, no account, and no server call — and it keeps showing the item
> as it was when it was shared, even after the item is re-crafted or
> disenchanted.
>
> Works on twitch.tv and dashboard.twitch.tv. If a link can't be read, the
> original URL stays visible and still opens the game site normally.

**Category**: Entertainment (Chrome / Edge) · Games & Entertainment (AMO)

## Single purpose (Chrome Web Store field)

> Render Path of Dust item-share links in Twitch chat as the item's name with a
> hover card showing that item's stats.

## Permission justification

No `permissions` and no `host_permissions` are declared. The only access is a
content script matched to `https://www.twitch.tv/*` and
`https://dashboard.twitch.tv/*`:

> The extension only rewrites Path of Dust item links inside Twitch chat, so it
> runs on Twitch pages and nowhere else. `all_frames` is required because
> Twitch chat is rendered in an iframe (popout chat, the dashboard, and the
> Path of Dust desktop app all embed it).

## Data / privacy answers

Nothing is collected, transmitted, or stored. Answer every Chrome data-usage
checkbox "no", and certify:

- no remote code — all scripts ship in the package
- no network requests — the item card is decoded from the link text locally
- no `storage`, no cookies, no analytics, no background worker

That makes a privacy policy URL optional on Chrome and Edge; AMO's privacy
fields can state the same. Supply one anyway if a store form requires it.

## Assets still needed

- Chrome: 1–5 screenshots at 1280×800 or 640×400 (PNG/JPEG). A 440×280 small
  promo tile is optional unless the listing is submitted for featuring.
- Edge: at least one screenshot, 1280×800.
- AMO: screenshots optional but worth adding.

Best screenshot: a Twitch chat message where the link already reads
`[Ascended Hood]` with the stats card open beside it. Bag → **Share** in the
desktop app, paste into your own chat, hover.

## Before submitting — open questions

- **Brand rights**: the listing uses the "Path of Dust" name and art. Store
  reviewers can ask for proof of authorization when a listing carries a game's
  brand; have that ready if the extension is published under an account that
  isn't the game's.
- **"Path of Exile style"** in the short description names a third-party
  trademark. It is descriptive comparison, not affiliation, but it is the one
  line most likely to draw a review question — dropping it costs nothing:
  "Path of Dust item links in Twitch chat become the item's name — hover to see
  the item's full stats card." (108 chars).
- **Version**: 0.3.0 is fine to publish, but a first public release is usually
  cut as 1.0.0. Bump `manifest.json` and rebuild if you want that.
- **What 0.3.0 changes**: it reads version 2 `#pod-item=` payloads (see the
  README's payload contract). The desktop app emits those only for items whose
  version 1 link can't fit a Twitch message at all, so 0.2.1 keeps working for
  everything it already handled — but it shows a raw URL, not a card, for the
  biggest items.
