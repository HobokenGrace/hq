Changes from the website today to v1 and open questions; the guide pages show only v1.

## Changes from the site today

### [Accessibility](./accessibility.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Target | No guide conformance level | WCAG 2.2 AA for pages, email and internal tools |

### [Buttons](./buttons.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Variants | Light bordered event secondary; near-black primary hover | Secondary is dark `#202526` with white text; light bordered variant is Outline; primary hover and pressed use distinct dark oranges |
| Sizes and targets | Event actions 44px; controls vary | 30/36/42/48px controls, with expanded hit areas; standalone links and checkbox rows at least 44px |
| Underlines | Default thickness and offset; link hover removes the underline; bold links underline only on hover | Every underline 1px, 0.15em below the text, 75% of the text color; links (bold ones too) are underlined and the underline fades out over 150ms on hover |

### [Cards and lists](./cards.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Shapes | 10 card shapes; many square and bordered | Standard card and documented variants; 8px corners |

### [Disclosure](./disclosure.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| FAQ | [Clickable heading; closed links remain focusable](https://github.com/HobokenGrace/hgmain/blob/8145e80236f5dc5e7dc8b1fc1a5d145dc92718ec/src/components/sections/FaqSection/index.tsx#L108-L162) | Button with state and controlled panel; closed content inert |
| Dialogs | Full-screen media layer without dialog or focus semantics | Native dialog, focus handling and scroll lock; 400/560/720px sizes; media may remain full-screen |
| Tabs and tooltips | Neither component exists | No tabs for now; tooltips only for extra hints |
| Carousels and banners | Unnamed carousel controls; story autoplay; banner dismiss target about 36px | Named 44px controls and current-slide state; no autoplay without pause; 44px dismiss target |

### Events (website)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Actions | Register and Add to calendar can both be filled | One primary action per view |
| Filters | [Calendar filter in URL only](https://github.com/HobokenGrace/hgmain/blob/8145e80236f5dc5e7dc8b1fc1a5d145dc92718ec/src/components/events/EventList.tsx) | Visible filter when a list spans calendars |
| Status | Row shows cancellation, not recurrence or registration | Use words, not color alone, if those statuses are needed |

### [Forms](./forms.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Checkbox and radio | [24px checkbox](https://github.com/HobokenGrace/hgmain/blob/8145e80236f5dc5e7dc8b1fc1a5d145dc92718ec/src/components/molecules/FormBlock/CheckboxFormControl/index.tsx#L9-L46), no visible focus or minimum row height; no radio | 20px box, 44px label row, visible focus; radio pattern |
| Textarea | Five rows, free resize, no count | Minimum 112px, vertical resize; count only with a limit |
| Validation | Browser validation and one form-level error | Submit validation, then live validation for fields in error; linked summary, field messages and success state |
| Vendor forms | Tally and JotForm can leave blank frames; giving has fallback | Reserve space and provide visible failure fallback; Tally stays fail-closed |

### [Icons](./icons.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Family | [Inline SVGs](https://github.com/HobokenGrace/hgmain/tree/8145e80236f5dc5e7dc8b1fc1a5d145dc92718ec/src/components/svgs) from Font Awesome, a 24×24 filled set and one-offs | Lucide replaces Font Awesome and the 24×24 set |
| Sizes | 12, 16, 20, 24, 28 and 32px | Inline 1em with 0.375em gap; standalone 16/20/24px; button icons follow button size |
| Color and names | Carousel arrows use accent; some icon buttons are unnamed | Icons inherit text color; name icon-only buttons and hide decorative icons |

### [Photography and imagery](./imagery.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Photo style | Existing images use real people, places and natural light | Choose real people and places, natural light and no stock |
| Hero text | Drop shadow without scrim | Shared bottom-up scrim; flat text |
| Publishing | No enforced focal point or consent field; placeholder alt text appears | Set and check focal point; meaningful alt text; record consent for adults and children |
| Exports | CDN serves multiple sizes | Export at twice the largest display size, then stop |

### [Corners, depth, and spacing](./layout.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Corners | 6px controls; square cards; 8px embeds; email card 12px and host panel 10px | 4px controls; 8px cards, panels and email card/host panel; square sections; pill only where appropriate |
| Shadows | Buttons and photo text use drop shadows; search uses extra-large shadow | Flat controls and photo text; medium shadow only for floating surfaces |
| Focus | Header removes outline | 2px focus ring with 2px offset |

### [Messages and series](./cards.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Series artwork | [Uploaded ratio](https://github.com/HobokenGrace/hgmain/blob/8145e80236f5dc5e7dc8b1fc1a5d145dc92718ec/src/components/sections/MessageSeriesSection/index.tsx); no enforced canvas | 16:9 with title inside 80% safe area |
| Series block | Count implied by cards; strip has no heading; title touches image on phones | Show count and strip heading; add 16px phone spacing |
| Message list and audio | Image cards only; no audio player | Labelled text-row option; if audio is added, native controls, transcript and no autoplay |

### [Motion](./motion.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Tokens | Tailwind timings used directly; button hover 200ms | Tailwind-named 150/200/300ms and in-out/in/out tokens; control hover 150ms |
| Movement | Hover image zoom, smooth scroll and autoplay; limited reduced-motion support | No control lift or looping decoration; parallax only as a fixed photo background, off under reduced motion; link underlines 150ms or autoplay without pause; honor reduced motion |

### [Navigation](./navigation.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Header and menu | [No nav landmark or current-page state](https://github.com/HobokenGrace/hgmain/blob/8145e80236f5dc5e7dc8b1fc1a5d145dc92718ec/src/components/sections/Header/index.tsx#L39-L94); mobile menu lacks focus handling and scroll lock | Named landmark, visible and programmatic current state; modal menu with focus handling and scroll lock |
| Search | Placeholder-only input; no result announcement or Escape close | Label input, announce results, close on Escape and restore focus |
| Footer | Small link targets, low-contrast copyright, no nav landmark; mail and phone open new tabs | 44px rows, readable copyright, named landmark; mail and phone stay in same tab |
| Pagination | Bare arrows, unmarked current page, no wrapping | Named pagination, current state, 44px targets and wrapping |

### [Pages](./pages.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Hero height | 70% screen on mobile; desktop minimum 560px | Aim for 60%; at least 3:1, at most 4:5 on phones or 16:9 from 640px, with a smooth transition |
| Slants | 6vw rise; top padding 9vw | Rise `min(5vw, 2.5rem)`; slant-aware padding |
| Side padding | 32px at all widths | Fluid 16px at 375px to 32px at 1280px, including header and footer |

### [People and staff](./cards.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| People and contact | [Staff](https://github.com/HobokenGrace/hgmain/blob/8145e80236f5dc5e7dc8b1fc1a5d145dc92718ec/src/components/sections/FeaturedItemsSection/index.tsx) and [counselor](https://github.com/HobokenGrace/hgmain/blob/8145e80236f5dc5e7dc8b1fc1a5d145dc92718ec/src/components/sections/FeaturedPeopleSection/index.tsx) cards do not link; contact details in footer | 1:1 portraits, names as text, sentence-case roles, consent; team role address where owned |
| Stories | Feed omits byline; story page omits date | Show byline on card and page, and date on page |
| Jobs | Apply opens a new tab without visible notice | Show external-link notice; sentence-case employment type |

### [Sections](./sections.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Padding | 48px vertical, 32px sides; slant overrides top | Fluid sides; flat edges 48px, top slant adds one quarter of rise, bottom adds full rise |
| Container | Can be placed left or right | Always centered; alignment controls text inside |

### [Loading, empty, error](./states.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Loading | [Skeletons](https://github.com/HobokenGrace/hgmain/blob/8145e80236f5dc5e7dc8b1fc1a5d145dc92718ec/src/components/sections/EmbedGivingSection/PushpayEmbed.tsx#L259-L291), blurred images and short status text | Reserve space, content-shaped skeletons, no spinner under about 300ms, announce long waits and stop pulse under reduced motion |
| Empty and error | Empty lists use one sentence; 404 has no return link; plain form errors | Empty state has title, line and action; errors explain recovery and preserve input; add return path |

### [Typography](./typography.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Display / hero | Bison 36/72px | 32→60px, weight 400, line 1.1 |
| H1–H3 | 36/72, 36/60, 20/30px; weight 400 | Lato 700: 32→48, 26→40, 20→32px |
| H4–H6 | Bison 20/24, 18/20, 16/18px | Lato 700: 18→24, 16→18, 14→16px |
| Body | 16/18px, line 1.5 | 16→18px, weight 400, line 1.4; lead body × 1.25; small fixed 14px |
| Scaling | Mobile and 640px-up sizes | Fluid between 375px and 1280px |

### [Writing and voice](./writing.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Case and actions | Mixed title and sentence case; some noun or vague actions | Sentence case and specific verb-first controls; proper names retain capitals |
| Voice and conventions | Rules vary outside event dates | Warm, plain and direct; consistent numbers, punctuation, form messages and date formats |

### [Design system](./index.html)
| Item | Site today (before) | v1 (after) |
| --- | --- | --- |
| Token delivery | Separate JSON and CSS token files | One plain `tokens.css`; remove `tokens.json` |

## Known gaps on the site

- **Focus and structure:** Header, fields and carousel controls remove focus outlines; skip link opens a new tab and stays hidden on focus; nested `main` elements and missing header/footer navigation landmarks.
- **Names and targets:** Carousel arrows and bullets and modal close are unnamed; header controls are 40×40px; footer links and the email Share event link have small targets. The old outline button boundary is only 1.32:1 on white.
- **Forms:** Signup fields have placeholder-only visible labels; checkbox focus is invisible; fields lack individual validation messages and state; vendor forms can fail without a fallback; Pushpay skeleton ignores reduced motion.
- **Disclosure and motion:** FAQ heading is not keyboard-operable and closed answers remain in the tab order; modal lacks dialog semantics and focus management; carousel autoplay has no pause control or focus pause; smooth scrolling ignores reduced motion.
- **Navigation:** Mobile menu lacks state, focus handling, Escape and scroll lock; search lacks a visible label, result announcement and Escape close; pagination has unnamed arrows, no current state and can overflow on phones; footer copyright contrast is low.
- **Images and media:** Nine home images use placeholder alt text; story links inherit that placeholder; background images have no alt. Message pages lack an h1, card links and carousel controls have missing names, the video player is mouse-only and forces autoplay. Quotes can remain invisible if the observer never runs.
- **Recovery:** The 404 has no return link; blocked Tally, JotForm and YouTube embeds lack a visible fallback.

## Open questions

### Brand and tokens
- Which colors and pairings belong in the official brand palette, including logo, legacy schemes and notice colors?
- Who can confirm Bison's use and hosting licence?
- Is Oswald approved as the Bison stand-in in email and the guide?
- Align email link orange `#BC5A12` with the site's `#B45C12` before release?
- Is the old light outline button's `#E0E0E0` boundary sufficiently visible?
- Should the email Share event target be enlarged?
- Keep or retire the unused legacy palette link color `#B31097`?
- Should 500ms image motion and the 1s background fade become tokens?
- Who owns the site's reduced-motion fixes?
- Confirm the source and licence of the retired 24×24 icon set?
- Keep the site's 12/28/32px icon exceptions or fold them into 16/20/24?
- Lucide v1 has no brand icons. Which set supplies social marks?
- Who signs off the WCAG 2.2 AA audit?

### Content and imagery
- Where are photo consent records kept, and who checks them before publication?
- Who owns CMS enforcement of alt text and rejection of the placeholder?
- Who owns adding the shared hero scrim?
- Is “HG” allowed in body copy or only in logos?
- Should navigation say “Grace Kids” and “Students” instead of “Kids”?
- Is the weekly talk a message, series or conversation?
- What are the scope and timing for sentence case on the site?

### Events, messages and people
- Keep 44px event buttons or use the standard 42px or 48px sizes; when registration is open, which action is primary?
- Should event rows show recurrence or registration status?
- Enforce 16:9 series artwork in the CMS?
- Should messages have their own speaker and duration fields instead of inheriting speakers from the series?
- Who owns captions and transcripts, and is audio or a podcast planned?
- Which team role email addresses exist, and who answers them?
- Do staff and counselors need profile pages?
- Should a speaker link to a staff or counselor record?
- Which standard card and variants should replace the site's 10 shapes?

### Implementation and ownership
- Is a shared tooltip needed, or are visible helper lines enough?
- Add a 500 page; who owns error-page copy?
- Can Tally, JotForm and Pushpay use Lato, `#B45C12` and 4px corners in their settings? If not, accept their defaults?
- Who checks vendor forms (Tally, JotForm, Pushpay) for labels, focus styles, and error handling?

## Token sources

Confirmed values occur in the cited source; inferred roles or values are v1 decisions, not brand approval.

| Tokens | Source and decision |
| --- | --- |
| `--hg-color-palette-*` (except the logo fills) | Confirmed in website [`content/data/style.json`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/content/data/style.json). `palette-link` records the legacy `link.color`; no component reads it. The site exposes the palette in [`tailwind.config.js`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/tailwind.config.js). |
| `--hg-color-palette-logo-orange`, `--hg-color-palette-logo-gray` | Confirmed from [`design/logo/hg-logo.svg`](./logo/hg-logo.svg), an unmodified Figma export from the shared Brand folder. These are logo fills, not UI roles. |
| `--hg-scheme-*` | Confirmed pairs from `.colors-a` to `.colors-h` in website [`src/css/main.css`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/src/css/main.css). B, D, E, and G are legacy large-text pairs. |
| `--hg-color-background`, `--hg-color-surface`, `--hg-color-surface-muted`, `--hg-color-text`, `--hg-color-text-muted` | Confirmed values: white page and `.colors-a`, `light` surface, `secondary` muted surface, `onLight` text, and `onSecondary` muted text. The role names are v1. |
| `--hg-color-primary`, `--hg-color-on-primary`, `--hg-color-primary-hover`, `--hg-color-primary-pressed` | Confirmed in website [`EventDetailActions.tsx`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/src/components/events/EventDetailActions.tsx): primary buttons use `bg-primary-strong text-on-primary hover:bg-dark`. Hover and pressed are a v1 proposal: `primary-strong` darkened 28% (`#82420D`, 7.7:1 with white) and 50% (`#5A2E09`, 11.5:1), because the site's near-black hover reads the same as pressed. |
| `--hg-color-outline`, `--hg-color-on-outline`, `--hg-color-outline-hover`, `--hg-color-outline-border` | Confirmed in the same file: outline-style pills use `border border-main bg-light text-on-light hover:bg-secondary`. The outline tokens describe the light bordered button, not the site’s `secondary` palette color. |
| `--hg-color-accent`, `--hg-color-on-accent` | Confirmed: `primary` in `style.json` and `.colors-e` in `main.css`; the email CTA uses it. Brand orange is for large text and non-text use only. |
| `--hg-color-accent-on-dark` | Confirmed in the [workers PR #47 template at 20accca](https://github.com/HobokenGrace/workers/blob/20acccad270a121565d59a84862e4859b479aef5/apps/webhook-tally/src/events/email-templates.ts) (merged) as the header accent. |
| `--hg-color-link`, `--hg-color-link-strong` | Inferred for `link`: site markdown links (`.sb-markdown a` in `main.css`) are underlined and inherit the surrounding text color; v1 fixes the token to the text color `#202526`. Inferred for `link-strong`: a v1 role using `primaryStrong` for bold standalone links on white only. |
| `--hg-color-border`, `--hg-color-border-control`, `--hg-color-focus` | Confirmed for `border` (`main`) and `focus` (`outline-primary`, 2px, offset 2px). Inferred for `border-control`: a v1 choice using `onSecondary` for a 3:1 field border. |
| `--hg-color-info*`, `--hg-color-success*`, `--hg-color-warning*`, `--hg-color-error*` | Inferred pairs for notices and form feedback. Each text-on-surface pair meets AA. |
| `--hg-font-body`, `--hg-font-display` | Lato and Bison are confirmed in website [`tailwind.config.js`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/tailwind.config.js) and [`src/css/font.css`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/src/css/font.css). The fallback stacks are inferred: body fallbacks follow the [workers PR #47 bodyFont at 20accca](https://github.com/HobokenGrace/workers/blob/20acccad270a121565d59a84862e4859b479aef5/apps/webhook-tally/src/events/email-templates.ts) (merged); display fallbacks are Oswald (from PR #47) plus Arial Narrow and Impact as condensed stand-ins. |
| `--hg-weight-regular`, `--hg-weight-bold`, `--hg-weight-black` | `regular` (400) and `bold` (700) are confirmed in [`content/data/style.json`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/content/data/style.json): h1-h3 use normal, h4-h6 use bold. `black` (900) is confirmed from the [workers PR #47 wordmark at 20accca](https://github.com/HobokenGrace/workers/blob/20acccad270a121565d59a84862e4859b479aef5/apps/webhook-tally/src/events/email-templates.ts) (merged). |
| `--hg-type-*`, `--hg-line-*` | v1 scale set in live review on 2026-12-29. Display and h1 to h6 and body are fluid from 375px to 1280px wide: display 32 to 60px (h1's sizes, with the top × 1.25), h1 32 to 48px, h2 26 to 40px, h3 20 to 32px, h4 18 to 24px, h5 16 to 18px, h6 14 to 16px, body 16 to 18px. Lead is body × 1.25; small is a fixed 14px. The site today uses 36/72px h1s at weight 400 and Bison for h4 to h6; see the Typography page. |
| `--hg-space-*`, `--hg-target-min`, `--hg-field-height` | Inferred 4px subset of the Tailwind spacing scale, plus v1 half steps from `0.5` to `7.5` (2px to 30px). The CSS variables write the half with an underscore, such as `--hg-space-2_5`. 44px buttons and 3.125rem fields are confirmed in [`main.css`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/src/css/main.css). The v1 `field-height` is 36px to match the default button. |
| `--hg-radius-*`, `--hg-shadow-*` | `none` matches `rounded-none` on the site's sections. `sm` (4px for all controls) and `lg` (8px, from `EventDetailActions`) are the v1 scale chosen in review; the site's 6px buttons (`style.json` "md") are not in the scale, and the email card and host panel move from 12px and 10px to 8px. `pill` is from event action pills. `shadow.md` is the Tailwind 3 default used by the web config. The site's drop shadows are not tokens: components stay flat. |
| `--hg-breakpoint-*`, `--hg-aspect-*` | `breakpoint.*` and `aspect.video` are Tailwind 3 defaults used by the web config. The site adds 9:16, 2:3, and 4:3 in [`tailwind.config.js`](https://github.com/HobokenGrace/hgmain/blob/ce7e84327f1ba161fe85df20f1a10b567e4e5b8e/tailwind.config.js). |
| `--hg-email-*` | Confirmed in the [workers PR #47 template at 20accca](https://github.com/HobokenGrace/workers/blob/20acccad270a121565d59a84862e4859b479aef5/apps/webhook-tally/src/events/email-templates.ts) (merged): 560px white card, `#E5E5E5` border, `#202526` header, `#E58A3A` accent, `#F3F3F3` host panel, `#D06F1A` CTA with a 6px radius and 22px bold display text, `#BC5A12` links, `#6E6E6E` footer, and the Lato/Oswald stacks. The card and panel radius is a v1 decision: 8px, where the template uses 12px and 10px. |
| `--hg-duration-*`, `--hg-ease-*` | Values confirmed at website `8145e80`: the 150ms Tailwind default and modal, 200ms buttons and nav underline, 300ms event description expand and carousel controls, and the Tailwind easing curves. The names follow Tailwind: durations are named by their milliseconds (`150`, `200`, `300`, as `duration-150`), and the curves are `in-out`, `in`, and `out`. The 150ms control-hover default is v1. The site's 500ms and 1s media motion is not tokenized. |

