# Chrome Web Store — submission checklist

Dashboard: https://chrome.google.com/webstore/devconsole
One-time $5 developer registration fee applies before the first publish.

**Upload**: `pod-item-links-0.3.0.zip` (this folder). Not the `.crx`, not the
`.xpi` — the uploader only accepts a zip with `manifest.json` at its root.

## Store listing tab

- **Name**: Path of Dust Item Links
- **Summary** (≤132 chars):
  `Path of Dust item links in Twitch chat become the item's name — hover to see its full stats, Path of Exile style.`
- **Description**: paste the detailed description from `../../STORE.md`.
- **Category**: Entertainment
- **Language**: English
- **Store icon**: taken from the package (`icons/128.png`) — nothing to upload.
- **Screenshots**: 1–5, **1280×800** or 640×400 PNG/JPEG. Put them in
  `screenshots/` here. At least one is required.
- **Small promo tile** 440×280: optional, only needed to be considered for
  featuring.

## Privacy tab

- **Single purpose** — paste verbatim:

  > Render Path of Dust item-share links in Twitch chat as the item's name,
  > with a hover card showing that item's stats.

- **Permission justification** — the manifest requests no `permissions`, so
  only the host-permission field appears. Paste verbatim:

  > The extension declares no permissions and no host permissions. Its content
  > script is limited to www.twitch.tv and dashboard.twitch.tv, the only places
  > Path of Dust item links are posted. It reads the link text already present
  > in chat, decodes the item data carried inside the link itself, and replaces
  > the URL with the item's name plus a hover card. No network requests, no
  > storage, no data collection. all_frames is required because Twitch renders
  > chat inside an iframe (popout chat and the dashboard both do this).
- **Remote code**: *No, I am not using remote code.* All scripts ship in the
  package.
- **Data usage**: tick nothing — no data is collected, transmitted, or sold.
  Then certify compliance with the developer program policies.
- **Privacy policy URL**: not required while every data checkbox is unticked.

## Distribution tab

- Visibility **Public** (or Unlisted while you test), all regions.

Review usually lands within a few days; a first submission from a new account
can take longer.
