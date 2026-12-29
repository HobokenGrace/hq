# Hoboken Grace design system

The v1 design for the website, internal tools, and email. Open [the guide](./index.html) from a local checkout; it needs no build step. The Cloudflare Worker `brand` serves this folder as static files ([`wrangler.jsonc`](./wrangler.jsonc)); [`.assetsignore`](./.assetsignore) lists what it does not serve. The sidebar comes from `NAV` in [`assets/guide.js`](./assets/guide.js); to add a page, copy one and add it there.

[PROPOSAL.md](./PROPOSAL.md) lists what changes from the website today, and the open questions.

## Tokens

[tokens.css](./tokens.css) is the only token file: CSS custom properties named `--hg-*`. Copy it into the consuming repo at a pinned commit (for the website, `design-tokens/`), import it in the global stylesheet, and record the hq commit in a comment. `bun design/tools/check-tokens.ts` checks that every `--hg-*` name in the guide and docs is defined.

### Website (Tailwind)

Keep the site's color names from `content/data/style.json`; do not add a parallel `hg-*` set.

| Role | Tailwind classes |
| --- | --- |
| Background and surface | `bg-light` |
| Muted surface | `bg-secondary` |
| Text / muted text | `text-on-light` / `text-on-secondary` |
| Primary button | `bg-primary-strong text-on-primary`, hover `#82420D`, pressed `#5A2E09` |
| Secondary button | `bg-dark text-on-dark`, hover `#3A4042`, pressed `#111415` |
| Outline button | `border border-main bg-light text-on-light hover:bg-secondary` |
| Accent (large text, fills, icons, rules) | `bg-primary` or `text-primary` |
| Accent on dark | `#E58A3A` on `#202526` for small text |
| Inline link | Text color, `underline`; the underline fades out on hover over 150ms ease-in-out (`--hg-underline-color-hover`) |
| Standalone link | `font-bold text-primary-strong`, on white only |
| Divider / field border | `border-main` / `border-on-secondary` |
| Focus ring | `focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary` |

```js
// tailwind.config.js. tokens.css from HobokenGrace/hq at <hq-commit>, imported in the global stylesheet.
theme: {
    extend: {
        colors: {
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
            // Fluid from 375px to 1280px; see Typography.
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

- Tailwind 3 cannot apply opacity modifiers (`bg-primary/50`) to a `var()` color; use the literal value from `tokens.css`.
- Radius: `rounded-none`, `rounded` (4px, controls), `rounded-lg` (8px, cards and panels), `rounded-full` (rarely). No `rounded-md` or `rounded-xl`.
- Components are flat. `shadow-md` is only for menus and popovers.
- Media queries take literal values, such as `768px`; custom properties do not work there.

### Internal tools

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
```

Fonts: Lato for hero titles, headings, and body. Bison is a bold display face, always 500 and uppercase; the repo does not host it, so the stack falls back to Oswald. Web font link: [Google Fonts](https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&family=Oswald:wght@500;700&display=swap).

### Logo

- Main logo: [`logo/hg-logo.svg`](./logo/hg-logo.svg), on white or a light surface. On dark, use [`logo/hoboken-grace/hoboken-grace-logo-white.svg`](./logo/hoboken-grace/hoboken-grace-logo-white.svg).
- Other logos: `logo/<group>/<logo>-<variant>.svg`; the default version has no variant (for example [`logo/equip/lead.svg`](./logo/equip/lead.svg) and [`logo/equip/lead-white.svg`](./logo/equip/lead-white.svg)).
- Clear space: half the wordmark height on all sides. Do not redraw, recolor, or stretch a logo.

### Email

- Shell: copy the [workers PR #47 template at 20accca](https://github.com/HobokenGrace/workers/blob/20acccad270a121565d59a84862e4859b479aef5/apps/webhook-tally/src/events/email-templates.ts), including `<meta name="color-scheme" content="light only">`, the font `<link>` inside `<!--[if !mso]><!-->...<!--<![endif]-->`, `body{margin:0;padding:0}`, the hidden preheader, and a plain-text version.
- Literal values in `style` attributes, with `bgcolor` on table cells as a fallback. Absolute links. Leave the area around the card unpainted.
- Card: 560px, white, 8px radius, `#E5E5E5` border.
- Header: `#202526`; white 13px/900 `HOBOKEN GRACE`; 34px/40px uppercase display title; 13px/700 `#E58A3A` uppercase eyebrow.
- Body 16px/26px `#202526`. Host panel `#F3F3F3`, 8px radius.
- CTA: full width, `#D06F1A`, white 22px/28px bold display text, 6px radius, 14px 24px padding.
- Links `#BC5A12`; footer 12px `#6E6E6E`.
- Fonts: `'Lato','Helvetica Neue',Helvetica,Arial,sans-serif` and `'Oswald','Helvetica Neue',Helvetica,Arial,sans-serif`. Gmail may ignore web fonts, so the fallbacks must work.

## Rules

- [WCAG 2.2 AA](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) for pages, email, and tools: 4.5:1 for text, 3:1 for large text (24px, or 18.67px bold) and UI parts.
- Primary actions: `primary` on `on-primary`. `accent` only for large text, fills, icons, and rules (3.52:1 on white); `accent-on-dark` for small text on `#202526`.
- Buttons: Primary (orange), Secondary (dark), Outline (white with a border), Ghost.
- Every underline is 1px, 0.15em below the text, at 75% of its text color (`--hg-underline-thickness`, `--hg-underline-offset`, `--hg-underline-color`). Set these on all elements, not only links, and underline with `text-decoration-line`: the `text-decoration` shorthand resets them.
- Links are underlined in the text color; on hover the underline fades out over 150ms. `link-strong` only on white.
- Dividers use `border`; fields and checkboxes use `border-control`. Focus: 2px `#D06F1A`, 2px offset.
- Buttons get a hit area 10% taller above and below and 4px wider each side. Sizes sm, md, lg, xl: 30, 36, 42, 48px tall with 14, 16, 18, 20px text; md is the default, and a field matches its button's size. Links and checkbox rows are at least 44px tall.
- Status and errors use words as well as color. Error text sits with its field and says how to fix it.
- Plain English, sentence case, verb-first labels ("Save changes").
- Web event times, Eastern: `Dec 12 · 4:00 - 5:30pm`, `10:30am - 1:00pm`, `Dec 12, 2027 · 4:00 - 5:30pm` (other years only), `Dec 12 · All day`, `Feb 6 - 8 · All day`, `Jan 30 - Feb 2 · All day`, `Jun 5 · 8:00pm - Jun 6 · 10:00am`.
- Email event times: `Saturday, December 12 at 4pm to 5:30pm`, `Saturday, December 12, all day`, `Saturday, December 12 at 4pm to Sunday, December 13 at 10am`. No minutes when zero, no time zone, no year.

## Guide

- **Foundations:** [Colors](./colors.html), [Logos](./logo.html), [Typography](./typography.html), [Icons](./icons.html) (Lucide), [Motion](./motion.html), [Corners, depth, and spacing](./layout.html), [Accessibility](./accessibility.html).
- **Components:** [Buttons and links](./buttons.html), [Cards and lists](./cards.html), [Forms](./forms.html), [Badges and notices](./badges.html), [Tables](./tables.html), [Navigation](./navigation.html), [Accordions, tabs, dialogs](./disclosure.html), [Loading, empty, error](./states.html).
- **Patterns:** [Sections](./sections.html), [Pages](./pages.html). Event, message, series, and people lists are in [Cards and lists](./cards.html).
- **Content:** [Writing and voice](./writing.html), [Photography and imagery](./imagery.html).

Anatomy diagrams (buttons, forms, cards) are hand-drawn inline SVG in the style of [Plotter](https://github.com/pasqualevitiello/plotter) (MIT): one ink (`currentColor`), 1-unit strokes, drawn 1:1 in CSS pixels. Check every label against the CSS when a value changes.

Live previews (Typography, Sections, Pages) draw a browser window at its real width, zoomed to fit. Breakpoints: xs 375, sm 640, md 768, lg 1024, xl 1280, 2xl 1536, 3xl 1920, 4xl 2560, 5xl 3440; the page frame stops at 1920px. Inside a preview, `cqw` stands in for `vw` and `@container vp` for media queries.

## Change the design

Name the screen or email, show before and after, and give any changed contrast ratios. Update `tokens.css`, the guide page, and [PROPOSAL.md](./PROPOSAL.md) together, then run the token check.