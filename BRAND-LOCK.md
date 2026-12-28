# BRAND LOCK: the crown

James, December 28, 2026: "the crown is a different crown. It's drifted. It's not the same one. As on Silencio. I really like the way that one looks on Silencio. You need to lock that in... I don't want that to drift."

**There is one crown. It is the crown of the live Silenzio site, used as its own file, never redrawn, traced, simplified, regenerated or restyled.**

| On this store | Is this Silenzio file, byte for byte | md5 |
|---|---|---|
| `assets/logo/sz/crown.webp` (every crown on a page: top bar, first page, opening, menu, footer, page heads, empty states, pull-to-reload) | `silenzio/img/marks/v484-crown.webp` | `bdc68c96e1c1036508d8a17b8b9bd8ed` |
| `assets/icon-512.png` | `silenzio/img/marks/icon-512.png` | `8cc4bad07a31a70946e538e793dde670` |
| `assets/icon-192.png` | `silenzio/img/marks/icon-192.png` | `4f2cf6dd0fcf69343b10a3c577f662bb` |
| `assets/apple-touch-icon.png` | `silenzio/img/marks/icon-180-square.png` | `cead96aaebebfa4cb00387a88091b7b8` |
| `assets/favicon-32.png` | `silenzio/img/marks/icon-32.png` | `1e4ad6f731ed93786acf59c6b7155bc6` |

Rules
- The app icon, home-screen icon and tab icon of Son of God are **the crown alone**, gold on the dark ground. No wordmark in the icon.
- The logo on the pages always says Son of God: the locked crown file placed beside or above the house name. Since v4.11 (12/28, his word: "the Silencio cursive, like that's the cursive that I'm trying to get for Son of God... the slanted cursive") the house name is set in the Silenzio script itself: Imperial Script (free, SIL Open Font License 1.1), stretched 1.4 sideways, leaned 55.8 degrees, the word level, in the crown's gold. Files: `assets/logo/sz/sog-script.webp` (large) and `assets/logo/sz/sog-script-bar.webp` (same drawing with heavier hairlines, for the top bar). Set it in no other script. His block wordmark (`assets/logo/sz/sog-word.webp`, cut from `assets/logo/own/gothic.png`) is kept as the backup and stays the wordmark of the Son of God line itself. Crown and name are put together in `store.css`; there is no single picture with a crown drawn into it.
- `assets/favicon.svg` only wraps the 192 icon unchanged. The share picture (`assets/og.jpg`, and the copies in `assets/share/`) uses the crown cut out of `icon-512.png`, pixels unchanged.
- The simplified crown (`silenzio/img/marks/crown.svg`, "small cut") is NOT the crown. It was used here in v4.3 to v4.7 and was the drift. Do not bring it back. `sog-bar.webp`, `sog-mark.webp` and `sog-crown.webp` were removed for that reason.
- `backend/marks.py` and `backend/publish-pictures.py` must not redraw icons, favicon or share picture. If a build needs a crown at a new size, take the largest Silenzio file above and scale it; never draw one.
- Before any release, `md5sum` the files above against this table.
