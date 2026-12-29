# Design system v1: handoff

Live session on the mbp, 2026-12-29. The next live session runs on the mba. Not served by the brand Worker (see `.assetsignore`).

## Where v1 stands

- Branch `design/v1-prep`, pushed to GitHub at `aff7efb` (plus the commit that adds this file). `main` has no `design/` folder yet. No PR is open. Draft PR hq#1 (`design/v0-opus`, the v0 draft) is still open; its branch is fully contained in `design/v1-prep`.
- The guide (`design/*.html`, 20 pages) is the **golden set**: it describes only the ideal v1 design. No "site today" comparisons, proposal labels, known gaps, open questions, or placeholder text on the pages.
- [`PROPOSAL.md`](./PROPOSAL.md) holds everything else: changes from the website today (before and after, per page), gaps on the live site, open questions, and token sources. Update it with every design change.
- [`README.md`](./README.md) is golden too: token use, the Tailwind mapping, internal tools, logo, email, and the rules.
- [`RELEASE-NOTES.md`](./RELEASE-NOTES.md) is a stale draft from the overnight prep. Rewrite it before release (it still has "pending scope confirmation" text).
- Checks: `bun design/tools/check-tokens.ts` (every `--hg-*` name used in the guide and docs is defined in `tokens.css`) and `bun test design/tools` (6 tests). Both passed at `aff7efb`.

## Decisions Nathan made (2026-12-29)

- **Branch path:** a new draft PR from `design/v1-prep` into `main`; close hq#1 with a link once Nathan says so.
- **Tokens:** one plain `tokens.css` that agents copy into a global stylesheet. `tokens.json`, the DTCG format, and its validator are gone.
- **Type scale:** Lato everywhere, fluid from 375px to 1280px. Display (hero titles) 32 to 60px, weight 400, follows h1 (h1 max × 1.25). h1 to h6 at 700: 32→48, 26→40, 20→32, 18→24, 16→18, 14→16. Body 16→18, line 1.4. Lead = body × 1.25 (20 to 22.5px). Small is a fixed 14px. Lato weights 400/700/900 only; Bison is always 500, uppercase.
- **Type playground** ships on Typography, closed by default (`<details>`). Its storage key is `hg-type-playground-v3`.
- **Rules adopted:** shape-based hero height, slant-aware fluid section padding, WCAG 2.2 AA, and every former "v1 proposal".
- **Motion:** Tailwind names (`--hg-duration-150/200/300`, `--hg-ease-in-out/in/out`). Hover and link underlines are 150ms. The motion demo is an accordion. Parallax is allowed as a fixed photo background; under reduced motion it scrolls with the content (the reduced-motion half was the agent's addition, not yet confirmed).
- **Buttons:** Primary (orange), Secondary (dark `#202526`, white text), Outline (the old light bordered button), Ghost. Secondary hover `#3a4042` and pressed `#111415` were picked by the agent; Nathan has not reviewed them.
- **Underlines, everywhere (not only links):** 1px, `0.15em` below the text, 75% of the text color (`--hg-underline-*`). Links fade the underline to 0% on hover over 150ms. Use `text-decoration-line: underline`; the `text-decoration` shorthand resets the color and thickness.
- **Icons:** Lucide replaces Font Awesome and the 24×24 set.
- **Pages merged:** Events, Messages and series, and People now live in **Cards and lists**, ordered by how much the website uses each pattern, with live carousels (stories, featured items, staff, messages). The event detail page, registration frame, and map were dropped as website-specific.
- **Logos:** the "Main logo" section is gone; the card grid covers it.
- **Text:** every word must fight for its existence. Visual do's and don'ts are live good/bad pairs (`.dd` component in `guide.css`). Shared components in `guide.css` and `guide.js`: `.dd`, accordion (`.acc`), carousel.
- **Workflow:** don't use the question tool in live sessions (it hides the text before it); ask in plain text. Keep replies compact. Commit when Nathan says, not after every micro edit.

## Open questions for Nathan

1. **Bison:** which role uses it in v1? No heading uses it now.
2. **Social icons:** Lucide v1 has no brand icons. Which set (Simple Icons was suggested)?
3. **Forms:** Nathan wanted to review the 20px checkbox and radio, textarea, and validation timing visually. They are rules now.
4. **Carousels:** one card per view with grey image boxes. Make them multi-card with realistic artwork, as on the site?
5. **Cards:** the site use of the event summary card and post cards A–C was not confirmed. Keep, merge, or drop?
6. **Secondary button** hover and pressed shades (above).
7. **Live site:** is `brand.hobokengrace.org` the right domain? Merging into `main` deploys `design/` (Workers Builds, `wrangler.jsonc`).
8. **Release tag:** `design-v1.0.0` (recommended; the hq repo holds more than design) or `v1.0.0`.
9. **Root README** on this branch says onboarding docs are not in the repo, but the onboarding page exists on branch `docs/onboarding`. Reconcile when both merge.
The full backlog of content and brand questions is in `PROPOSAL.md` → Open questions.

## Next 3 steps

1. **Draft PR:** open a draft PR from `design/v1-prep` into `main`. Body per Nathan's PR format: a one-line outcome, a mermaid diagram, screenshots of each changed component (Typography, Buttons, Cards and lists with carousels, Motion, Layout, Icons), the decisions above, and the deploy config (`design/wrangler.jsonc`, `.assetsignore`); agent context in a `<details>` block. Then ask Nathan before closing hq#1.
2. **Finish the review:** walk the open questions above with Nathan in the preview, and rewrite `RELEASE-NOTES.md` as the golden v1 summary.
3. **Release steps for Nathan** (he merges and tags; agents don't):
   1. Merge the PR into `main` (deploys the brand Worker from `design/`; check the Workers Builds run and the domain).
   2. Tag the merge commit `design-v1.0.0` and publish a GitHub release from `RELEASE-NOTES.md`.
   3. Update consumers: the website (HobokenGrace/hgmain: copy `tokens.css` to `design-tokens/`, import it, map Tailwind colors and the type scale per the README, record the hq commit); the workers email template (8px card and panel corners, the README email spec); internal tools (import `tokens.css`).

## Local setup (any machine)

- Preview: serve `design/` over http, not `file://` (the side panel blocks Google Fonts for files): `python3 -m http.server 8795 --bind <tailscale-ip>` from `design/`. It sends no no-cache headers, so hard-reload (Cmd+Shift+R) after edits.
- Bun runs the token check and tests. No build step, no secrets, no local fonts (Lato and Oswald load from Google Fonts; Bison is not hosted).
- To compare with the website, read a clone of HobokenGrace/hgmain (`prod`). Never run its build or deploy scripts.