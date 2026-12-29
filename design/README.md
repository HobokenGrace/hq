# Hoboken Grace design system

Start here when you build a page, an internal tool, or an email. V1 shares design tokens, which are named values for colors, fonts, and layout. It uses the website and the email template from workers PR #47 (merged) as references. The brand palette still needs approval.

Open [the style guide](./index.html) in a browser from a local checkout. No build step is required. The Cloudflare Worker `brand` serves this folder as static files ([`wrangler.jsonc`](./wrangler.jsonc)); [`.assetsignore`](./.assetsignore) lists files it does not serve. Each topic has its own page; the sidebar comes from the `NAV` list in [`assets/guide.js`](./assets/guide.js). To add a page, copy an existing one and add it to `NAV`. The guide loads Lato and Oswald from Google Fonts and uses system fonts if they are unavailable.

[tokens.css](./tokens.css) is the only token file: CSS custom properties named `--hg-*`. Add it to a global stylesheet and use the names. Run `bun design/tools/check-tokens.ts` to check that every `--hg-*` name in the guide and these docs is defined in it.

## Use the tokens

A consuming repo copies `design/tokens.css` from the hq repo at a pinned commit and imports it in its global stylesheet; it does not import this repo at runtime. For the website, `design-tokens/` is a good home. Record the hq commit you copied from in a comment in the consuming repo. The snippets below use `./design-tokens/`.

### Website (Tailwind)

The site already defines its colors from `content/data/style.json` in `tailwind.config.js`. Keep those names. Do not add a parallel `hg-*` color set where a site name already exists.

| Role | Site utility |
| --- | --- |
| Background and surface | `bg-light` |
| Muted surface | `bg-secondary` |
| Text | `text-on-light` |
| Muted text | `text-on-secondary` |
| Primary button | `bg-primary-strong text-on-primary`, hover `#82420D`, pressed `#5A2E09` (v1 proposal: today the site hovers to `hover:bg-dark`, which looks the same as pressed) |
| Secondary button | `border border-main bg-light text-on-light hover:bg-secondary` |
| Accent (large text, fills, icons, rules) | `bg-primary` or `text-primary` |
| Accent on dark | No site utility; use `#E58A3A` on `#202526` for small text (email header, guide masthead) |
| Inline link | `underline hover:no-underline` in the current text color |
| Standalone action link | `font-bold text-primary-strong` on white only; with an icon, the icon is 1em, 0.375em from the text, and only the text is underlined on hover |
| Nav link (header, menus) | `.sb-component-link`: bold uppercase, a 2px `currentColor` line 2px below that grows from the left on hover over 0.2s |
| Divider | `border-main` |
| Field border | `border-on-secondary` |
| Focus ring | `focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary` |

Import `tokens.css` in the global stylesheet, then point the existing Tailwind names at its variables:

```js
// tailwind.config.js
// tokens.css copied from HobokenGrace/hq at <hq-commit> and imported in the global stylesheet.
theme: {
    extend: {
        colors: {
            // The same names as content/data/style.json.
            main: 'var(--hg-color-palette-main)',
            light: 'var(--hg-color-palette-light)',
            'on-light': 'var(--hg-color-palette-on-light)',
            dark: 'var(--hg-color-palette-dark)',
            'on-dark': 'var(--hg-color-palette-on-dark)',
            primary: 'var(--hg-color-palette-primary)',
            'on-primary': 'var(--hg-color-palette-on-primary)',
            'primary-strong': 'var(--hg-color-palette-primary-strong)',
            secondary: 'var(--hg-color-palette-secondary)',
            'on-secondary': 'var(--hg-color-palette-on-secondary)',
            complementary: 'var(--hg-color-palette-complementary)',
            'on-complementary': 'var(--hg-color-palette-on-complementary)'
        },
        fontSize: {
            // The v1 type scale. Each size is fluid from 375px to 1280px; see the Typography page.
            display: ['var(--hg-type-display)', { lineHeight: 'var(--hg-line-display)' }],
            h1: ['var(--hg-type-h1)', { lineHeight: 'var(--hg-line-h1)' }],
            h2: ['var(--hg-type-h2)', { lineHeight: 'var(--hg-line-h2)' }],
            h3: ['var(--hg-type-h3)', { lineHeight: 'var(--hg-line-h3)' }],
            h4: ['var(--hg-type-h4)', { lineHeight: 'var(--hg-line-h4)' }],
            h5: ['var(--hg-type-h5)', { lineHeight: 'var(--hg-line-h5)' }],
            h6: ['var(--hg-type-h6)', { lineHeight: 'var(--hg-line-h6)' }],
            body: ['var(--hg-type-body)', { lineHeight: 'var(--hg-line-body)' }]
        }
    }
}
```

Tailwind 3 cannot apply opacity modifiers such as `bg-primary/50` to a `var()` color. Where the site needs one, copy the literal value from `tokens.css`.

The radius scale is `none` 0, `sm` 4px, `lg` 8px, and `pill`. Tailwind's defaults already match: `rounded-none`, `rounded` (4px), `rounded-lg`, and `rounded-full`. Use `sm` for controls such as buttons and fields, `lg` for cards and panels, and `pill` rarely. Do not use `rounded-md` or `rounded-xl`. Keep components flat; `shadow-md` is only for menus and popovers that float over the page. The guide's layout page shows each rule next to what the site does today.

Use literal values for media queries, such as `768px`. CSS custom properties do not work in a media query condition.

### Internal tools

Import `tokens.css` in the shared app stylesheet. Use the role names in component styles:

```css
/* Copied from HobokenGrace/hq at <hq-commit>. */
@import './design-tokens/tokens.css';

body {
    background: var(--hg-color-background);
    color: var(--hg-color-text);
    font-family: var(--hg-font-body);
}

.card {
    padding: var(--hg-space-4);
    background: var(--hg-color-surface);
    border: 1px solid var(--hg-color-border);
    border-radius: var(--hg-radius-lg);
}

.muted {
    color: var(--hg-color-text-muted);
}
```

Use `surface-muted` for quiet panels. The secondary button uses `secondary`, `on-secondary`, `secondary-border`, and `secondary-hover`. The focus outline is 2px `focus` with a 2px offset.

Use Lato for body text and most headings. Use Bison for short display text. The repo does not host Bison, so the display stack falls back to Oswald. If you load web fonts, use the [Google Fonts link](https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&family=Oswald:wght@500;700&display=swap) from the guide.

### Logo

The main logo is [`logo/hg-logo.svg`](./logo/hg-logo.svg), from the shared Brand folder. Department, ministry, and brand logos (for merch, booklets, and other printed pieces) are in [`logo/<group>/`](./logo/), as `logo/<group>/<logo>-<variant>.svg`, where the variant is the version name shown on the logo page; the default version has no variant, for example [`logo/equip/lead.svg`](./logo/equip/lead.svg) and [`logo/equip/lead-white.svg`](./logo/equip/lead-white.svg).

The files come from the church Google Drive. Most were converted from .ai or .pdf with text as outlines; a few were already SVG. White versions are for dark backgrounds. Entries marked Draft are not final.

Use [`design/logo/hg-logo.svg`](./logo/hg-logo.svg) on white or another light surface, such as `surface-muted`. Keep at least half the wordmark height clear on all sides. Do not place the full-color or gray logo on `#202526`; the gray fill is about 2.9:1 there. The SVG is an unmodified Figma export; do not edit it. Use [`logo/hoboken-grace/hoboken-grace-logo-white.svg`](./logo/hoboken-grace/hoboken-grace-logo-white.svg) on dark backgrounds.

### Email

Copy the outer table from the workers PR #47 template linked below (the guide page is removed for now). Use literal colors, sizes, and fonts in `style` attributes, with `bgcolor` on table cells as a fallback. Leave the area around the card unpainted.

The guide example omits parts of the real shell. Also copy `<meta name="color-scheme" content="light only">`, the font `<link>` inside `<!--[if !mso]><!-->...<!--<![endif]-->`, `body{margin:0;padding:0}`, the hidden preheader div, and a plain-text version. The full shell is the [workers PR #47 template at 20accca](https://github.com/HobokenGrace/workers/blob/20acccad270a121565d59a84862e4859b479aef5/apps/webhook-tally/src/events/email-templates.ts) (merged).

The template from workers PR #47 (merged) uses a 560px white card with a 12px radius and an `#E5E5E5` border. The header is `#202526` with white 13px/900 `HOBOKEN GRACE` text, a 34px/40px uppercase display title, and a 13px/700 `#E58A3A` uppercase eyebrow. Body text is 16px/26px `#202526`. The host panel is `#F3F3F3` with a 10px radius. The v1 tokens round both the card and the host panel to 8px (`radius.lg`); update the template to match. The full-width CTA is `#D06F1A` with white 22px/28px bold display text, a 6px radius, and 14px 24px padding. Small links are `#BC5A12`; the footer is 12px `#6E6E6E`.

Use the email stacks from the template: `'Lato','Helvetica Neue',Helvetica,Arial,sans-serif` for body and `'Oswald','Helvetica Neue',Helvetica,Arial,sans-serif` for display. Gmail can ignore web fonts, so the fallbacks must work. Include absolute links. Rounded corners and full-width button clicks can vary by mail client.

## Rules

* Meet [WCAG AA contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html): at least 4.5:1 for normal text and 3:1 for large text and non-text UI. Large text starts at 24px regular or 18.67px bold.
* Use `primary` with `on-primary` for primary actions. Hover uses `primary-hover`. Use `accent` only for large text, fills, icons, and decorative rules; it reaches 3.52:1 on white. Use `accent-on-dark` for small text on `#202526`.
* The secondary button is white with a `#E0E0E0` border, dark text, and a `#F3F3F3` hover. It is not the site's gray `secondary` palette color.
* Inline links use the text color with an underline; hover removes the underline. `link-strong` is for bold standalone links on white only. Do not use it on `surface-muted`; it reaches 4.22:1 there.
* Use `border` for dividers and `border-control` for fields and checkboxes. Keep the focus outline visible: 2px `#D06F1A` with a 2px offset. It passes 3:1 on white, `#F3F3F3`, and `#202526`.
* Use a white version on dark backgrounds; if a logo has none, use it on white or a light surface. Keep clear space of at least half the wordmark height.
* Give every button an invisible hit area 20% taller than the button (10% above and below) and 4px wider on each side, half the 8px gap, so neighbors never overlap. Fields come in the button sizes: sm, md, lg, and xl are 30, 36, 42, and 48px tall with 14, 16, 18, and 20px text. md (36px) is the default; pair a field with the button of the same size. Keep standalone links and checkbox rows at least 44px tall, and include the label in the clickable area for a checkbox.
* Use words as well as color for errors and statuses. Pair error text with its field and tell people how to fix the problem.
* Write in plain English. Use short labels that name the action, such as “Save changes.” Use sentence case for controls and headings.
* On the site, show event times in Eastern time, such as `Dec 12 · 4:00 - 5:30pm`. Use a short month, a middle dot with spaces, a spaced hyphen, and a 12-hour clock that always shows minutes. Use lowercase `am` and `pm`. Show the meridiem once when both ends share it (`4:00 - 5:30pm`); show both when they differ (`10:30am - 1:00pm`). Add the year only when the event is outside the current Eastern year, such as `Dec 12, 2027 · 4:00 - 5:30pm`. Use `Dec 12 · All day` for one all-day event, `Feb 6 - 8 · All day` for a same-month all-day range, and `Jan 30 - Feb 2 · All day` for a range across months. Use `Jun 5 · 8:00pm - Jun 6 · 10:00am` when a timed event crosses a day.
* In event emails, follow the workers PR #47 format (merged): `Saturday, December 12 at 4pm to 5:30pm`. Use the full weekday, month, and day, `at` before the start time, and `to` before the end. Omit minutes when they are zero. For an all-day event, write `Saturday, December 12, all day`. For an event that ends on the next day, write `Saturday, December 12 at 4pm to Sunday, December 13 at 10am`. Omit the time zone and year.

## Guide pages

Each page below states what the site does today, with sources at website `origin/prod` `8145e80`, and marks anything else as a v1 proposal.

* **[Writing and voice](./writing.html):** the names, capitalisation, button and link wording, date formats, and tone the site uses today, then v1 rules for the gaps: sentence case, verb-first buttons, one format per date type, numbers, punctuation, form messages, and plain language. Web event times stay as `format-date.ts` writes them, such as `Dec 12 · 4:00 - 5:30pm`.
* **[Forms](./forms.html):** besides the field anatomy and sizes, the page now covers checkbox and radio (20px box in a 44px label row), textarea (112px minimum, vertical resize, a count only with a limit), validation (on submit, then live on fields already in error, with a linked summary and a success state), and the three vendor forms: Tally registration, JotForm applications, and Pushpay giving. The site has no radio, signup fields have placeholder-only labels, and vendor frames have no fallback when they fail.
* **[Navigation](./navigation.html):** one sticky white header with a logo, up to seven primary links, and search; below `lg` the links move into a full-screen menu. The footer is a brand block and three link groups. Dated events use a 44px back link, feeds use pagination, and the site has no breadcrumbs. Gaps: no `nav` landmark or current-page state, no focus handling or scroll lock in the menu, an unlabelled search field, and 40×40 menu buttons.
* **[Accordions, tabs, dialogs](./disclosure.html):** the FAQ accordion, Read more, the full-screen modal, the carousel, and the dismissible banner, each with a keyboard demo. The site has no tabs or tooltip component; v1 keeps tabs out and allows a tooltip only for extra information. Gaps: the FAQ row is a clickable heading, the modal has no dialog semantics or focus handling, and carousel controls have no names.
* **[Loading, empty, error](./states.html):** what a screen shows while it waits, when there is nothing to show, and when it fails. Today the site holds space with the giving-form skeleton, blurred image placeholders, and short status text; empty lists say one sentence in a live region; the 404 page has no link back. v1: reserve the box, shape skeletons like the content, no spinner under about 300ms, announce long waits, stop the pulse under reduced motion; empty states get a title, one line, and one action; errors say what happened and what to do, reuse the Badges notice, and keep the person's input.
* **[Events](./events.html):** the event list row (one link: 16:9 artwork or a calendar placeholder, date line, title, place) and the date page (title, facts, a five-line description with Read more, an action column, map, and other dates). Actions are 44px with 44×44 icon-only buttons; registration is a Tally frame that fails closed. Dates come from `format-date.ts` in Eastern time.
* **[Messages and series](./messages.html):** the `/messages` feed and a message page. A series block pairs artwork with the series title, speakers, and date range, then a strip of 16:9 message cards. A message page runs title, subtitle, date, a YouTube player, body, and the series block. The page proposes series artwork rules (16:9, title inside an 80% safe area) and lists the gaps: no `h1`, unnamed card links and carousel controls, a mouse-only video player, and forced autoplay.
* **[People and staff](./people.html):** how the site shows people: the staff carousel on About, counselor cards, speakers on messages, story cards and the story page, quotes, and job listings, with replicas built from tokens and no real names or photos. v1: one 1:1 portrait ratio, names as text and never in the photo, sentence-case roles, team role emails instead of personal contacts, and recorded photo consent.
* **[Accessibility](./accessibility.html):** v1 targets WCAG 2.2 level AA for pages, emails, and internal tools. The page collects this guide's rules into one checklist (contrast, text, focus, targets, forms, images, motion, structure), each linked to where it is shown, plus five checks to run before shipping and the gaps confirmed on the home page today.
* **[Photography and imagery](./imagery.html):** where photos go, a proposed style (real people and places, natural light, no stock), and text on photos: white hero text needs a bottom scrim, not only `drop-shadow-md`. It covers crops and focal points, alt text with good and bad examples, proposed consent rules for adults and children, and the formats and sizes the site serves from Cloudinary and the Sanity CDN. Example photos are hotlinked from the public site; no image files are in the repo.
* **[Icons](./icons.html):** the site draws 56 inline SVGs in `src/components/svgs/`: 22 from a 24×24 filled set, 32 from Font Awesome Free 6, and 2 one-offs. V1 adopts Font Awesome Free 6 Solid for UI icons and Brands for social marks. Inline icons are `1em` with a `0.375em` gap; standalone icons are 16, 20, or 24px in `currentColor`. Name icon-only buttons, give them a 44px target, and hide decorative icons with `aria-hidden="true"`.
* **[Motion](./motion.html):** three durations with Tailwind's names, `150` for colour and hover, `200` for underlines and small moves, and `300` for menus and accordions, with `in-out`, `in`, and `out` easing. Under reduced motion, remove movement but keep the state change. No parallax, no looping decoration, and no autoplay without a pause control.

## Diagrams

The anatomy diagrams on the buttons, forms, and cards pages are inline SVG drawn by hand in the visual grammar of [Plotter](https://github.com/pasqualevitiello/plotter) (MIT): flat, one ink (`currentColor`, except the focus ring in its real color), 1-unit strokes, opacity for hierarchy, and a few true dimensions. They use Lato instead of Plotter's label font. They are drawn at 1:1, one SVG unit per CSS pixel, so check every label against the CSS when a value changes.

## Responsive previews

The Typography, Sections, and Pages guides show live previews in a pretend browser window. Pick a breakpoint or drag the handle. The breakpoints are grouped by device: phone (xs 375), tablet (sm 640, md 768), laptop (lg 1024, xl 1280), desktop (2xl 1536, 3xl 1920), and ultrawide (4xl 2560, 5xl 3440). 4xl and 5xl are preview widths for ultrawide screens; the page frame stops at 1920px. You can drag up to 3840px; arrow keys move it 10px, or 100px with Shift. The window is drawn at its real width, then zoomed to fit the column, at most 75%. Past 1920px the page frame stops, and hatching shows the window around it. Inside a preview, `cqw` stands in for the site's `vw`, and `@container vp (min-width: ...)` stands in for its media queries. The markup and script are in `assets/guide.css` and `assets/guide.js`.

## Token sources

“Confirmed” means the value or pair appears in the cited code. “Inferred” means v1 chose the role, scale, or value. Neither label means brand approval.

| Tokens | Source and decision |
| --- | --- |
| `--hg-color-palette-*` (except the logo fills) | Confirmed in website [`content/data/style.json`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/content/data/style.json). `palette-link` records the legacy `link.color`; no component reads it. The site exposes the palette in [`tailwind.config.js`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/tailwind.config.js). |
| `--hg-color-palette-logo-orange`, `--hg-color-palette-logo-gray` | Confirmed from [`design/logo/hg-logo.svg`](./logo/hg-logo.svg), an unmodified Figma export from the shared Brand folder. These are logo fills, not UI roles. |
| `--hg-scheme-*` | Confirmed pairs from `.colors-a` to `.colors-h` in website [`src/css/main.css`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/src/css/main.css). B, D, E, and G are legacy large-text pairs. |
| `--hg-color-background`, `--hg-color-surface`, `--hg-color-surface-muted`, `--hg-color-text`, `--hg-color-text-muted` | Confirmed values: white page and `.colors-a`, `light` surface, `secondary` muted surface, `onLight` text, and `onSecondary` muted text. The role names are v1. |
| `--hg-color-primary`, `--hg-color-on-primary`, `--hg-color-primary-hover`, `--hg-color-primary-pressed` | Confirmed in website [`EventDetailActions.tsx`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/src/components/events/EventDetailActions.tsx): primary buttons use `bg-primary-strong text-on-primary hover:bg-dark`. Hover and pressed are a v1 proposal: `primary-strong` darkened 28% (`#82420D`, 7.7:1 with white) and 50% (`#5A2E09`, 11.5:1), because the site's near-black hover reads the same as pressed. |
| `--hg-color-secondary`, `--hg-color-on-secondary`, `--hg-color-secondary-hover`, `--hg-color-secondary-border` | Confirmed in the same file: secondary pills use `border border-main bg-light text-on-light hover:bg-secondary`. The token names describe the button, not the site's `secondary` palette color. |
| `--hg-color-accent`, `--hg-color-on-accent` | Confirmed: `primary` in `style.json` and `.colors-e` in `main.css`; the email CTA uses it. Brand orange is for large text and non-text use only. |
| `--hg-color-accent-on-dark` | Confirmed in the [workers PR #47 template at 20accca](https://github.com/HobokenGrace/workers/blob/20acccad270a121565d59a84862e4859b479aef5/apps/webhook-tally/src/events/email-templates.ts) (merged) as the header accent. |
| `--hg-color-link`, `--hg-color-link-strong` | Inferred for `link`: site markdown links (`.sb-markdown a` in `main.css`) are underlined and inherit the surrounding text color; v1 fixes the token to the text color `#202526`. Inferred for `link-strong`: a v1 role using `primaryStrong` for bold standalone links on white only. |
| `--hg-color-border`, `--hg-color-border-control`, `--hg-color-focus` | Confirmed for `border` (`main`) and `focus` (`outline-primary`, 2px, offset 2px). Inferred for `border-control`: a v1 choice using `onSecondary` for a 3:1 field border. |
| `--hg-color-info*`, `--hg-color-success*`, `--hg-color-warning*`, `--hg-color-error*` | Inferred pairs for notices and form feedback. Each text-on-surface pair meets AA. |
| `--hg-font-body`, `--hg-font-display` | Lato and Bison are confirmed in website [`tailwind.config.js`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/tailwind.config.js) and [`src/css/font.css`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/src/css/font.css). The fallback stacks are inferred: body fallbacks follow the [workers PR #47 bodyFont at 20accca](https://github.com/HobokenGrace/workers/blob/20acccad270a121565d59a84862e4859b479aef5/apps/webhook-tally/src/events/email-templates.ts) (merged); display fallbacks are Oswald (from PR #47) plus Arial Narrow and Impact as condensed stand-ins. |
| `--hg-weight-regular`, `--hg-weight-bold`, `--hg-weight-black` | `regular` (400) and `bold` (700) are confirmed in [`content/data/style.json`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/content/data/style.json): h1-h3 use normal, h4-h6 use bold. `black` (900) is confirmed from the [workers PR #47 wordmark at 20accca](https://github.com/HobokenGrace/workers/blob/20acccad270a121565d59a84862e4859b479aef5/apps/webhook-tally/src/events/email-templates.ts) (merged). |
| `--hg-type-*`, `--hg-line-*` | v1 scale set in live review on 2026-12-29. Display and h1 to h6 and body are fluid from 375px to 1280px wide: display 32 to 60px (h1's sizes, with the top × 1.25), h1 32 to 48px, h2 26 to 40px, h3 20 to 32px, h4 18 to 24px, h5 16 to 18px, h6 14 to 16px, body 16 to 18px. Lead (20px) and small (14px) stay fixed. The site today uses 36/72px h1s at weight 400 and Bison for h4 to h6; see the Typography page. |
| `--hg-space-*`, `--hg-target-min`, `--hg-field-height` | Inferred 4px subset of the Tailwind spacing scale, plus v1 half steps from `0.5` to `7.5` (2px to 30px). The CSS variables write the half with an underscore, such as `--hg-space-2_5`. 44px buttons and 3.125rem fields are confirmed in [`main.css`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/src/css/main.css). The v1 `field-height` is 36px to match the default button. |
| `--hg-radius-*`, `--hg-shadow-*` | `none` matches `rounded-none` on the site's sections. `sm` (4px for all controls) and `lg` (8px, from `EventDetailActions`) are the v1 scale chosen in review; the site's 6px buttons (`style.json` "md") are not in the scale, and the email card and host panel move from 12px and 10px to 8px. `pill` is from event action pills. `shadow.md` is the Tailwind 3 default used by the web config. The site's drop shadows are not tokens: components stay flat. |
| `--hg-breakpoint-*`, `--hg-aspect-*` | `breakpoint.*` and `aspect.video` are Tailwind 3 defaults used by the web config. The site adds 9:16, 2:3, and 4:3 in [`tailwind.config.js`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/tailwind.config.js). |
| `--hg-email-*` | Confirmed in the [workers PR #47 template at 20accca](https://github.com/HobokenGrace/workers/blob/20acccad270a121565d59a84862e4859b479aef5/apps/webhook-tally/src/events/email-templates.ts) (merged): 560px white card, `#E5E5E5` border, `#202526` header, `#E58A3A` accent, `#F3F3F3` host panel, `#D06F1A` CTA with a 6px radius and 22px bold display text, `#BC5A12` links, `#6E6E6E` footer, and the Lato/Oswald stacks. The card and panel radius is a v1 decision: 8px, where the template uses 12px and 10px. |
| `--hg-duration-*`, `--hg-ease-*` | Values confirmed at website `8145e80`: the 150ms Tailwind default and modal, 200ms buttons and nav underline, 300ms event description expand and carousel controls, and the Tailwind easing curves. The names follow Tailwind: durations are named by their milliseconds (`150`, `200`, `300`, as `duration-150`), and the curves are `in-out`, `in`, and `out`. The 150ms control-hover default is v1. The site's 500ms and 1s media motion is not tokenized. |

Website links point to the private [`HobokenGrace/hgmain`](https://github.com/HobokenGrace/hgmain) repo. The token sources above are from `origin/prod` at `ce7e84327`. See the site's [`format-date.ts`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/src/events/format-date.ts) and the [workers PR #47 template at 20accca](https://github.com/HobokenGrace/workers/blob/20acccad270a121565d59a84862e4859b479aef5/apps/webhook-tally/src/events/email-templates.ts) (merged) for the two event date formats.

## Propose a change

In a proposal for this repo, name the screen or email that needs the change. Include before-and-after screenshots and any affected contrast ratios. Update `tokens.css`, the guide, and the source notes together, and run the token check. Get review before teams adopt the change.

## Open questions

* **Palette:** Which colors and pairings belong in the official brand palette? Review the v1 role choices, the logo colors, the legacy schemes, and the notice colors.
* **Bison licence:** Who can confirm where we can use and host it? The public guide names Bison but does not include the font file.
* **Oswald stand-in:** Is Oswald approved as the Bison stand-in in email and the guide? The template from workers PR #47 (merged) already uses it.
* **Email link orange:** The email uses `#BC5A12` for small links (4.56:1); the site uses `#B45C12` (4.69:1). Align before release?
* **Secondary button border:** The border is `#E0E0E0` on white (1.32:1) from the site's secondary style. It is hard to spot; review the boundary.
* **Email Share event target:** The `Share event` link is under 44px tall, matching the template from workers PR #47 (merged). Review the target size.
* **Legacy link color:** `palette-link` `#B31097` is in `style.json`, but no component reads it. Keep it for compatibility or retire it?
* **Notice colors:** The info, success, warning, and error pairs are v1 choices. Confirm them with brand and accessibility review.
* **Media motion:** Should the site's 500ms image motion and 1s background fade become tokens? v1 leaves them out.
* **Control hover duration:** The site uses 200ms for buttons; v1 proposes 150ms (`--hg-duration-150`). Which should the site adopt?
* **Reduced motion on the site:** Only `EventDescription` honours reduced motion. Page-wide smooth scroll always applies, and the story carousel autoplays with no pause button. Who owns the fix?
* **24×24 icon licence:** The site's 24×24 icon set has no source or licence note. Confirm it, or retire it as v1 proposes.
* **Icon size exceptions:** Events uses 12px and 28px icons and the video player 32px. Keep them as exceptions or fold them into 16/20/24?
* **Social marks:** Switch the site's social icons to Font Awesome Brands, or keep the current marks?
* **Accessibility target:** Confirm WCAG 2.2 AA as the target, whether emails and internal tools share it, and who signs off an audit.
* **44px house rule:** Keep 44px where AA asks for 24px? The header search and menu buttons are 40×40 today.
* **Visible labels:** Should every signup field have a visible label instead of placeholder text only?
* **Photo consent:** Where are consent records kept, and who checks them before a photo is published?
* **Alt text in the CMS:** Should the CMS require alt text and reject the `altText of the image` placeholder?
* **Hero height:** Adopt the shape-based hero height on [Pages](./pages.html) (60% of the screen, never flatter than 3:1, never taller than 4:5 on phones or 16:9 from 640px)? It drops today's 560px desktop minimum, so short laptop windows get a shorter hero.
* **Section padding:** Adopt the [Pages](./pages.html#slants) padding proposal? A top slant adds a quarter of the rise to the 48px top padding and a bottom slant the full rise, and the sides grow from 16px at 375px to 32px at 1280px instead of 32px everywhere.
* **Hero scrim:** Should the site add a shared bottom scrim behind hero text and drop `drop-shadow-md`?
* **HG in copy:** Is "HG" allowed in body copy, or only inside logos?
* **Ministry names:** Should the nav say "Grace Kids" and "Students" instead of "Kids"?
* **Message vocabulary:** Is the weekly talk a message, a series, or a conversation? The nav says "Watch", the footer "Messages", and the home page uses all three.
* **Sentence case on the site:** Adopting sentence case changes labels such as "New Here" to "New here". Confirm the scope and timing.
* **Event actions:** Keep the 44px event buttons, or move them to the standard 42px or 48px sizes? When registration is open, Register and Add to calendar are both filled; which one is primary?
* **Event row status:** Should list rows say when an event repeats or needs registration? Today only "Cancelled" shows on the row.
* **Series artwork:** Enforce 16:9 series artwork in the CMS, or keep the uploaded ratio?
* **Message fields:** Should a message get its own speaker and duration fields instead of inheriting speakers from the series?
* **Captions and audio:** Who owns captions and transcripts for message videos? Is audio or a podcast planned?
* **Mobile menu:** Make it a modal dialog with focus handling and scroll lock, as v1 proposes, or a simpler disclosure?
* **Current page:** Should the header mark the current page with `aria-current` and a visible state?
* **Modal:** Replace the full-screen modal with a native `<dialog>` at 400, 560, or 720px? The media viewer may stay full screen.
* **Tooltips:** Is a shared tooltip needed, or are visible helper lines enough?
* **Error pages:** Add a 500 page and a link back on the 404? Who owns the copy?
* **Embed fallbacks:** Give the Tally registration frame and the YouTube player a visible fallback link, as the giving form has?
* **People contact:** Which team role email addresses exist, and who answers them? Do staff and counselors need profile pages?
* **Checkbox size:** Keep the site's 24px checkbox or adopt the 20px v1 box?
* **Vendor form styling:** Can Tally, JotForm, and Pushpay be set to Lato, `#B45C12`, and a 4px radius in their own settings? If not, do we accept their defaults?
