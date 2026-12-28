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
- The logo on the pages always says Son of God: the locked crown file placed beside or above the house name. Since v4.11 (12/28, his word: "the Silencio cursive, like that's the cursive that I'm trying to get for Son of God... the slanted cursive") the house name is set in the Silenzio script itself: Imperial Script (free, SIL Open Font License 1.1), stretched 1.4 sideways, leaned 55.8 degrees, the word level, in the crown's gold. Since v4.18 the three words are joined into one mark (see "The house name" below); the two v4.11 pictures `assets/logo/sz/sog-script.webp` and `sog-script-bar.webp` stay in the repo only as the backup of the unjoined version. Set it in no other script. His block wordmark (`assets/logo/sz/sog-word.webp`, cut from `assets/logo/own/gothic.png`) is kept as the backup and stays the wordmark of the Son of God line itself. Crown and name are put together in `store.css`; there is no single picture with a crown drawn into it.
- `assets/favicon.svg` only wraps the 192 icon unchanged. The share picture (`assets/og.jpg`, and the copies in `assets/share/`) uses the crown cut out of `icon-512.png`, pixels unchanged.
- The simplified crown (`silenzio/img/marks/crown.svg`, "small cut") is NOT the crown. It was used here in v4.3 to v4.7 and was the drift. Do not bring it back. `sog-bar.webp`, `sog-mark.webp` and `sog-crown.webp` were removed for that reason.
- `backend/marks.py` and `backend/publish-pictures.py` must not redraw icons, favicon or share picture. If a build needs a crown at a new size, take the largest Silenzio file above and scale it; never draw one.
- Before any release, `md5sum` the files above against this table.

# The house name: one master, joined (v4.18, December 28, 2026)

James: "the Son of God in the cursive... needs to be redone so that... it flows together as one print. Like one thing. The cursive Son of God, it looks good, it just needs they need to connect." And: "obviously if we're making changes to that, then we would make changes to all of them."

- **One source:** `brand/make-sog-script.py` builds the mark from the real font (`brand/ImperialScript-Regular.ttf`, SIL Open Font License, text beside it). It writes `assets/logo/sz/sog-script.svg` (the master, large sizes) and `assets/logo/sz/sog-script-small.svg` (same drawing, heavier hairlines, for small sizes and for cloth). **Never edit those two files by hand and never trace, redraw or regenerate the lettering.** To change the mark, change a number in the script and run it.
- **How it is joined:** the three words keep a small space so each still reads at footer size (v4.18 had none and read as one word). The exit stroke of the n is carried across the space into the o, and the exit stroke of the f into the bowl of the G, each by a smooth shear of that one stroke; everything is merged into one outline. Same typeface, same stretch (1.4) and lean (55.8 degrees), same gold (#C9A56A) as before.
- **Every use comes from the master and changes with it in the same release:** first page, opening, footer (`store.css`), share picture (`assets/og.jpg` and its copies in `assets/share/`), and the cursive "Son of God" on any garment picture. A release that changes the master re-runs all of them.
- **Where it stands:** large. The top bar does not carry it (see below).

# The top bar: his original logo, in gold (v4.18)

James: "the logo in the top middle should be like the original Son of God logo. But, like, in gold."

- `assets/logo/sz/sog-original-gold.webp` is `assets/logo/own/gothic.png` (his block Son of God logo) with the colour changed to the house gold and nothing else: same pixels of shape, 1600 wide, lossless. Since v4.19 it stands alone in the top bar, centred (James: "You should remove the crown in the top middle."); the crown stays on the first page, in the footer, in the icons and everywhere else.
- Before the Silenzio look (December 27) the top bar carried the gold Son of God crest with his own handwritten signature beside it; those files are still in `assets/logo/` (`crest-sog-gold*.webp`, `own/sig-sog.png`).

# The first page picture (v4.18)

James: "there's, like, too much of a dark, like spot behind the logo and the crown, which should be smaller. But, on the Silencio one before, we just had it where the whole image was a little bit darker." "Or whatever fading you had on Silencio."

- No dark ground behind the mark. The picture carries the Silenzio home page's own fade (read from the Silenzio site, v5.45): picture dimmed to six tenths, under a top-to-bottom gradient of .30, .05 at 24%, .55 at 66%, solid at the foot. Silenzio's small dark oval behind its words is left out on purpose.
- The crown in the first-page mark is 16% of the mark's width. The crown file itself is untouched.

# The quality rule (standing, every site)

James: "it needs to look really clean, like, really not AI. Like, very smooth, like, writing. Like, no jaggedness, like, I'm gonna notice little details. And that goes with all the websites and everything."

- Every mark is line art from a real source: outlines of a real font, his own files, or the locked Silenzio files. No generated or traced lettering, no upscaled small pictures, no hand-moved pixels.
- A mark ships as SVG, or as a picture at three times or more of its largest size on a page.
- Before a release, look at each changed mark at 400% and at its real size on a phone. Joins read as one pen stroke: no kinks, bumps, doubled thick spots or broken hairlines. If it is not clean it stays a draft.
- Known limit: the locked crown file is 240 pixels wide, so it is sharp up to 80 points wide on a phone. Do not show it larger from this file; for a larger crown take the largest Silenzio crown file and scale it down, never up.

# One piece, one picture, everywhere (standing, December 28, 2026)

James: "Any of these clothing updates we're doing, we need to bring it over up to the main Silencio store."

- A clothing piece looks the same wherever it lives: this store, the Silenzio site store and the Silenzio full store page. A change to a shared piece is made once and lands in all three in the same pass.
- The shared final pictures are kept by item number in the project folder `silenzio/products/`. Take a shared piece's picture from there; when a shared piece is changed here, save the final file there too and tell the Silenzio side.

# The house brand kit (December 28, 2026)

James: "we need to have the full brand kit. For all the different brands." "companies will have, like, many different marks... Kinda like what we're doing with Silencio."

- **One page, one link, private to James:** "Son of God Clothing House brand kit", https://claude.ai/artifact/83q1f2upvVTCBeQCNgqgod. Updated in place; never a second page. The Silenzio line keeps its own kit (items 01 to 90): https://claude.ai/artifact/CAFEmGTQzTPGNTuLS9VBK9.
- **Numbers:** `KIT-NUMBERS.md` beside `NUMBERS.md`. H = the house; SGM, ANM, RFM, PIM, SZM = the marks of a line (the M keeps them apart from store pieces such as SG01). Numbers never move.
- **What is his and what is new:** every item carries a tag. "Yours" = his own drawing or file, read on December 28 from his Dropbox logo folders on the Mac (`Other/Logos/Son of God`, `Other/Logos/RFS`, `Other/Son of God®/Apparel/Master/Designs Final`); web-size copies and the file list are in Drive `backend/brand-kit-sources-2026-12-28/`. "Made Dec 26" = the crests drawn by the picture maker in the earlier kit, not by him. "New try" = new lockups, seals, patterns, labels and tags built only from his marks, the locked crown file and real fonts.
- **Nothing tagged New try goes on the store until James picks it by number.** A picked mark is then exported from the kit's sources at full size; it is never redrawn.
- **The crown** appears in the kit only as the locked file, in its own gold. No line has a crown of its own.
- **Open with James:** RFM08 (a photograph found in his RFS logo folder, read as "the eye image"; it shows a person, so it stays off the store until he says whose picture it is). The gold pistol (a photograph) and the parts drawing (looks like a page from a maker's manual) in the Pistola section carry a source caution. The Pistola name check is still open.
- **To check later:** `assets/logo/paper-sog.svg` (a background tile used by `store.css`) draws a simple five-point crown over a shield; it is not the locked crown.

## One brand, and one record for shared pieces (December 28, 2026, v4.27 and v4.28)

His words, 6:38 to 6:49 PM: "I think we do that" (one brand, Son of God; Angel, Silenzio and the rest are designs on its pieces). "We're just shopping, like, sportswear, not necessarily, like, a brand." "I think we just kinda remove Rich Fit Sick altogether." "It's the Silencio website, but this is the Silencio store. It's an expansion on the store." "Like the club issue. They should have, like, a little marker. That way I know what's there. And they need to be synced. So if I edit the clothes on one, they update on the other."

- This replaces the house-with-lines structure above. The store is Son of God, shopped by the kind of clothes. Rich Fit Sick is off the store (catalog.js `off`; nothing deleted).
- The reference for the design, the styling and the branding of the whole store is the Silenzio Club Issue. Branding means the site (pages, backgrounds, menus, headers). The marks on a clothing piece are not changed for it.
- **A shared piece is edited in ONE place:** the record `/mnt/project-files/silenzio/pieces.json`. It is private (it also holds held-back pieces and reference photos) and is never copied into this repo or the Silenzio repo. After an edit, both sites are written from it in the same pass. Here: `python3 brand/sync-pieces.py --write`, then `python3 brand/make-piece-pages.py --write`, then the version bump and push. Never edit the name, the details or the Club Issue place of a shared piece in catalog.js by hand: the next sync would undo it.
- The Club Issue marker is the locked crown file (`assets/logo/sz/crown.webp`), top left of the picture, the item number top right. It is drawn from `club` in catalog.js.
