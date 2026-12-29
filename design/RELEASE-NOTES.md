# Hoboken Grace design system v1 release notes

**DRAFT — 2026-12-29.** Not released. Scope pending confirmation.

## What v1 is

Version 1 is the first published release of the Hoboken Grace design system. It gives the website, email, and internal tools one set of tokens, rules, components, and website patterns. Start at the [guide overview](./index.html) or the [README](./README.md).

The guide lives at `brand.hobokengrace.org` (deploy link not yet confirmed; see Known gaps). Consuming repos copy `tokens.css` from the hq repo at a pinned commit, import it in their global stylesheet, and record that commit in a comment. They do not import this repo at runtime.

## What's included

### Tokens

- [tokens.css](./tokens.css) is the only token file: CSS custom properties with `--hg-` names. Add it to a global stylesheet; agents and build tools read it as is.
- Groups: color, scheme, font, type, line, weight, space, radius, shadow, duration, ease, breakpoint, aspect, and email.
- **Type scale:** display (hero titles) and h1 to h6 and body are fluid from 375px to 1280px wide; lead and small stay fixed. See [Typography](./typography.html).
- **Motion:** Tailwind's names, `--hg-duration-150`, `-200`, and `-300`, and `--hg-ease-in-out`, `-in`, and `-out`.
- `bun design/tools/check-tokens.ts` checks that every `--hg-*` name in the guide and docs is defined in `tokens.css`.

### Guide pages (22)

- **Foundations:** [Colors](./colors.html), [Logos](./logo.html), [Typography](./typography.html), [Icons](./icons.html), [Motion](./motion.html), [Corners, depth, and spacing](./layout.html), [Accessibility](./accessibility.html)
- **Components:** [Buttons and links](./buttons.html), [Cards](./cards.html), [Forms](./forms.html), [Badges and notices](./badges.html), [Tables](./tables.html), [Navigation](./navigation.html), [Accordions, tabs, dialogs](./disclosure.html), [Loading, empty, error](./states.html)
- **Patterns:** [Sections](./sections.html), [Pages](./pages.html), [Events](./events.html), [Messages and series](./messages.html), [People and staff](./people.html)
- **Content:** [Writing and voice](./writing.html), [Photography and imagery](./imagery.html)

### Logo library

The [Logos page](./logo.html) covers the main [logo](./logo/hg-logo.svg), its [white version](./logo/hoboken-grace/hoboken-grace-logo-white.svg), and department, ministry, and brand logos. Each card can copy or download SVG, PNG, or JPG. White versions are for dark backgrounds. Entries marked Draft are not final.

### Email guidance

The README [Email section](./README.md#email) covers the template, the 560px card, header, CTA, web font stacks with system fallbacks, and the full shell from the workers PR #47 template (merged 2026-12-07).

## Changes since the v0 preview

- **Tokens:** `tokens.css` is the only token file; `tokens.json` is removed. The type scale is fluid and adds display and h1 to h6 tokens in place of title and heading. Motion tokens use Tailwind's names.
- **Docs:** The pages and README say v1 instead of v0. Workers PR #47 is marked merged. Root README links are fixed.
- **Audit:** All 23 guide pages had a link and contrast audit. It found no broken internal links and no wrong contrast numbers in the docs. Token pairs that miss AA are listed under Known gaps.

## Decided for v1 (pending scope confirmation)

- **Ship scope:** All 22 guide pages and the tokens ship, and accepted proposals will be marked as rules. Pending confirmation; no page is changed this way yet.
- **Hero height:** Adopt the shape-based hero height on [Pages](./pages.html).
- **Section padding:** Adopt the slant-aware and fluid section padding on [Pages](./pages.html#slants).
- **Type scale:** The v1 scale on [Typography](./typography.html), set in live review. The type playground ships, closed by default.
- **Tokens:** One plain `tokens.css`; no JSON token file.
- **Accessibility:** WCAG 2.2 level AA is the target for pages, email, and internal tools.
- **Motion:** Tailwind's duration and easing names.
- **Text:** Docs say v1 and no longer call workers PR #47 open.
- **Live site:** Publish at `brand.hobokengrace.org`. Pending confirmation; see Known gaps.

## Still open

Brand and accessibility decisions remain open: palette approval, the Bison licence and the Oswald stand-in, ministry names, the accessibility target and sign-off, and review items from the email template. The [README Open questions](./README.md#open-questions) lists them all. The README [token sources](./README.md#token-sources) shows what is confirmed or inferred.

## How to adopt

- **Website (Tailwind):** Follow [README: Website (Tailwind)](./README.md#website-tailwind). Import `tokens.css` and point the site's existing color names and the type scale at its variables.
- **Internal tools:** Follow [README: Internal tools](./README.md#internal-tools). Import `tokens.css` in the shared stylesheet and use the role names.
- **Email:** Follow [README: Email](./README.md#email). Use literal values and copy the full shell from the workers PR #47 template.

Record the hq commit you copied from in the consuming repo.

## Known gaps

- **Deploy link:** `wrangler.jsonc` configures the `brand` Worker to deploy `design/` on pushes to main that touch `design/`, but the link to `brand.hobokengrace.org` is not confirmed yet.
- **First publish:** hq `main` has no `design/` folder yet. v1 is the first published release.
- **Bison font:** The repo does not host Bison. The display stack falls back to Oswald.
- **Draft logos:** Entries marked Draft on the Logos page are not final.
- **Images:** Example photos are hotlinked from the public site. No image files are in the repo.
- **Contrast:** These token pairs miss WCAG AA and stay open questions: `link-strong` on `surface-muted` (4.22:1), the secondary button border `#E0E0E0` (1.32:1 on white), the gray logo on `#202526` (2.87:1), and email links `#BC5A12` on the `#F3F3F3` panel (4.11:1).
- **Email guide page:** The standalone email guide page is removed for now. Email guidance lives in the README.
