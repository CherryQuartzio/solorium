# Solorium Design System Reference

Design reference for the **Solorium** Ghost theme (`quangmn.com`) and auxiliary properties (such as `notes.quangmn.com`). All tokens, dimensions, breakpoints, and interaction behaviors below come directly from the theme templates, stylesheets, and client scripts in this repository.

## 1. Typography & Font Stacks

Base root scaling in Solorium uses `html { font-size: 62.5%; }` (`1rem = 10px`), so pixel equivalents are included alongside `rem` values for projects using a standard `16px` root.

- **Fonts loaded** (`assets/css/fonts.css`, `default.hbs`):
  - **Sans / UI / Headings / Body:** `Manrope` (variable weights `200..800`)
  - **Site Title / Logo:** `Urbanist` (variable weights `100..900`)
  - **Serif option:** `Libre Baskerville` (`400`, `700`, `400 italic`)
  - **Code / Monospace:** `JetBrains Mono` (`400`, `700`, `800`, `400 italic`, `700 italic`)
- **CSS font stacks** (`assets/css/base/vars.css`):
  - `--font-sans: Manrope, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif, Urbanist`
  - `--font-serif: Libre Baskerville, Georgia, Times, serif`
  - `--font-mono: JetBrains Mono, Menlo, Consolas, Monaco, Liberation Mono, Lucida Console, monospace`
- **Type scale & styling:**
  - Site logo (`.gh-head-logo`): `Urbanist`, `font-weight: 500`, `text-transform: lowercase`, `white-space: nowrap`, `letter-spacing: -0.02em`
    - Desktop: `2.4rem` (`24px`)
    - Mobile (`max-width: 767px`): `2.2rem` (`22px`)
  - Body copy (`--content-font-size`): `clamp(1.7rem, 0.38vw + 1.4rem, 2rem)` (`17px–20px`)
  - Article title (`.gh-article-title`): `clamp(4rem, 2.86vw + 2.63rem, 7.2rem)`, `font-weight: 800`, `line-height: 1`, `letter-spacing: -0.03em`
  - Article excerpt (`.gh-article-excerpt`): `clamp(1.8rem, 0.54vw + 1.54rem, 2.4rem)`, `font-weight: 500`, `line-height: 1.45`
  - `h2` (`.gh-content h2`): `2.25em`, `letter-spacing: -0.03em`
  - `h3` (`.gh-content h3`): `1.6em`
  - Captions (`figcaption`): `1.3rem` (`13px`), right-aligned

## 2. Color System & Dark Mode

Solorium uses a 3-state theme mode (`system` → `light` → `dark`) stored in `localStorage` (`autoDarkMode`, `darkMode`) and applied in `<head>` via `assets/js/theme-head.js` to avoid FOUC.

- **Backgrounds:**
  - Light default (`@custom.default_background_color` in `package.json`): `#fefefa` (`quangmn.com` live site uses `#f9f8f2` via Ghost custom setting)
  - Dark default (`@custom.dark_mode_background_color` in `package.json`): `#000000`
  - `--transition-duration: 0.5s`: `body` transitions `background-color 0.5s ease`, and `theme-head.js` toggles `html.is-theme-transitioning` during mode switches so foreground text, borders, tag chips, TOC links, buttons, and AI chat surfaces crossfade in lockstep (`0.5s ease`) while keeping normal hover/tap states crisp (`0.15s ease`).
  - Theme toggle icon (`.js-theme-toggle svg`) plays `@keyframes themeIconEnter` (`0.25s ease-out`) when switching modes.
- **Text, Controls & Borders:**
  - Light mode (`has-dark-text`): primary text `#15171a` (`--color-darker-gray` / `--color-primary-text`), secondary text `rgba(0, 0, 0, 0.7)`, hairline border `rgba(0, 0, 0, 0.08)` (`--color-border`), control border `rgba(0, 0, 0, 0.44)` (`--color-control-border`), utility gray `rgba(151, 163, 175, 0.14)` (`--color-utility-gray`).
  - Dark mode (`has-light-text`): primary text `#ffffff`, secondary text `rgba(255, 255, 255, 0.64)`, hairline border `rgba(255, 255, 255, 0.2)`, control border `rgba(255, 255, 255, 0.45)`, utility gray `rgba(151, 163, 175, 0.14)`.
- **Adaptive Accent Color (`theme-head.js`):**
  - Contrast checked against the active background using YIQ brightness (`>= 128` dark text vs `< 128` light text).
  - On dark backgrounds with a dim Ghost accent color (`--ghost-accent-color`), `ensureDarkModeContrast()` preserves a `+60` per-channel RGB lift when contrast already meets `>= 4.5:1` against the dark background (or interpolates toward white until `>= 4.5:1`), sets `--accessible-accent-color` and `--accent-button-text` (`#ffffff`, `#15171a`, or `#000000`, guaranteeing `>= 4.5:1` contrast) on `<html>`, and styles accent buttons (`.gh-button-share`, `.gh-primary-btn`, `.kg-btn-accent`, `.ai-chat-send`, `.ai-chat-bubble.is-user`), inline prose `.gh-content a` links (excluding UI links like `.toc-link`, `.gh-article-tag`, `.gh-button-share`, `.gh-author-name-list > a`, `.gh-author-image`, `.gh-article-date`, `.kg-btn`, `.kg-cta-button`, `.kg-header-card-button`), `blockquote` borders, and inline `:not(pre) > code`.
- **Elevated Surfaces (Dropdowns, Modals, Cards, Sodo-Search):**
  - Light surface: `#ffffff`
  - Dark surface: `#242424` (dropdowns / AI chat surfaces) or shifted surface (`+60` per channel in `assets/js/iframe-theme.js` / dark modal `#141414`), paired with `box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15)` (light) / `0 4px 16px rgba(0, 0, 0, 0.4)` (dark).

## 3. Layout, Grid & Spacing

- **Container & Gutters** (`assets/css/base/vars.css`, `assets/css/content/layout.css`):
  - `--container-width: 1440px`
  - `--gap: clamp(24px, 1.7032rem + 1.9355vw, 48px)`
  - `--header-spacing: clamp(4.8rem, 4rem + 2.5vw, 8rem)` (`48px–80px`)
- **12-Column Canvas Grid (`.gh-canvas`):**
  - `grid-template-columns: repeat(12, minmax(0, 1fr))`
  - Desktop (`>= 992px`): content spans center `4 / span 6`; wide blocks span `4 / span 9` (constrained to `4 / span 6` inside posts with `.gh-article-meta` via `.gh-content:has(> .gh-article-meta) > .kg-width-wide` so wide embeds do not overlap the right sidebar); full-bleed blocks span `1 / span 12`.
  - Tablet (`<= 991px`): content `3 / span 8`, wide `3 / span 10`.
  - Mobile (`<= 767px`): content `2 / span 10`, wide `1 / span 12`.
  - Small mobile (`<= 480px`): content `1 / span 12`.
- **Page Headers (`page.hbs`):**
  - Pages without a cover image (`.no-image`) align title and excerpt to the content column (`4 / span 6` desktop, `3 / span 8` `<= 991px`, `2 / span 10` `<= 767px`, `1 / span 12` `<= 480px`) regardless of TOC visibility.
  - Pages with a cover image and active TOC on desktop (`body.page-template:not(.no-toc) .gh-article:not(.no-image)`) expand title and excerpt to `1 / span 12`.
  - When a page disables title and excerpt (`@page.show_title_and_feature_image` false), `page.hbs` renders `<h1 class="sr-only">{{title}}</h1>` to preserve landmark/heading hierarchy (`<h1>` → `<h2>`) outside `.gh-content`, and `margin-top` on `.gh-content` and its first non-full-bleed child is zeroed so `.page`'s `--header-spacing` is not doubled above the first `<h2>`.
- **Post Article Meta (`post.hbs`):**
  - Placed as the first child inside `<section class="gh-content gh-canvas">` (below `<header class="gh-article-header gh-canvas">` and any cover image):
    - **Desktop (`>= 992px`):** Non-sticky right sidebar (`grid-column: 10 / span 3; position: absolute; top: 0; padding-left: var(--gap)`), stacking `.gh-article-meta-author`, `.gh-article-tags`, and `.gh-button-share` vertically with `gap: 24px` (with `.gh-content:has(> .gh-article-meta) { min-height: 24rem; }`).
    - **Smaller viewports (`<= 991px`):** Flows inline before the first post body block (`gap: 18px 16px`), placing `.gh-article-meta-author` (`order: 1`) and `.gh-button-share` (`order: 2`) on the first row and wrapping `.gh-article-tags` onto a new row (`order: 3; flex-basis: 100%`).
  - **Author & Meta Controls:**
    - Avatar (`.gh-article-meta .gh-author-image`): `52px × 52px`, `1px solid var(--color-border)`, circular; `.gh-article-meta-wrapper` uses `display: flex; flex-direction: column; justify-content: center; flex: 1 1 11rem; min-width: 0` with `0` extra top/bottom offset so name and date stay vertically centered beside the avatar.
    - Category pills (`.gh-article-tag`, `.gh-card-tag`): outlined pills (`min-height: 3.1rem`, `padding: 5px 14px`, `border-radius: 99px`, transparent rest background, `1px solid var(--color-control-border)`), `font-size: 1.4rem`, `font-weight: 600`, neutral primary text (`var(--color-primary-text)`), no underline (`0.18` hover / `0.28` active gray overlay on post `.gh-article-tag` links; rendered below `.gh-card-meta` in `partials/loop.hbs` with `margin-top: 16px` matching `.gh-card-meta`/excerpt line rhythm, or `12px` in Parallax feed with white border/text).
    - Share button (`.gh-button-share`): filled accent CTA (`background-color: var(--accessible-accent-color, var(--ghost-accent-color))`, `color: var(--accent-button-text, var(--color-white))`, `border: 0`, `border-radius: 0.6rem !important`, `padding: 6px 16px`, `gap: 8px`), no outline, no underline (`opacity: 0.9` on mouse hover, `filter: brightness(0.88)` on press).

## 4. Header, Cover Dismiss & Navigation

- **Desktop Header (`.gh-head`):**
  - Transparent background (`background-color: transparent`), `--head-nav-gap: 32px`, `.gh-head-inner` vertical padding `3rem` (`30px`) top/bottom.
  - Navigation links (`font-weight: 700`) sit horizontally with compact negative-margin hit areas (`padding: 0.2em 0.3em; margin: -0.2em -0.3em; border-radius: 0.5rem`).
- **Mobile Header (`<= 767px`):**
  - Full-width header (`#gh-head`) with fixed `height: 64px`, `.gh-head-inner` `padding-top: 2rem; padding-bottom: 2rem;` (`20px`).
  - `#gh-head .gh-head-brand`: grid `1fr auto auto`, `gap: 12px`, height `64px`.
  - `.gh-burger`: `2px` rounded bars (`border-radius: 99px`), `top: 10px` / `top: 18px`, rotating cleanly to an `X` at `top: 14px` when `.is-head-open` is active.
  - Open mobile menu (`.is-head-open #gh-head`): `position: fixed; inset: 0;`, translucent acrylic background (`rgba(255, 255, 255, 0.3)` light / `rgba(0, 0, 0, 0.4)` dark) with `backdrop-filter: blur(16px)` and background page scroll lock (`body.is-head-open { overflow: hidden; }`).
- **Icon Buttons (`.gh-icon-btn`):**
  - Hit box: `30px × 30px`, `border: 0`, `border-radius: 0.8rem`, `background: transparent`, `padding: 0.3em`, `margin: -0.3em 0`, `outline: none`.
  - Inner SVG: `20px × 20px`, `opacity: 1`, `transition: none !important`.
  - Search button (`.js-search-toggle svg`): subtle click feedback (`scale(0.86)` on `:active`, `@keyframes searchClickPop` `0.26s` via `.is-search-clicked`).
  - Theme switcher cycles `system` (`half-sun-moon`) → `light` (`sun`) → `dark` (`moon`) with `stroke-width: 2.4`.
- **Cover Dismiss Button (`#dismiss-cover`, `.cover-arrow`):**
  - Renders an optional `<span class="cover-arrow-label" aria-hidden="true">Posts</span>` directly inside `<button class="cover-arrow has-label">` in `index.hbs` (hidden at `<= 767px`), keeping label and chevron inside a single box (`gap: 0.35em; padding-left: 0.4875em`) so hover dim (`0.8`) and `0.15s ease` gray `:active` highlights stay synchronized.

## 5. Touch, Click & Focus Interaction Rules

- **Native Tap Highlight & Sticky Hover Prevention:**
  - `* { -webkit-tap-highlight-color: transparent; }`
  - Hover dims/overlays are gated to true mouse pointers (`@media (hover: hover) and (pointer: fine)`), and shared-theme `:hover` opacity/color rules are explicitly reset under `@media (hover: none), (pointer: coarse)`.
- **Unified Click & Tap Feedback (`.is-pressed` & `:active`):**
  - Interactive links and buttons share a subtle gray overlay (`rgba(150, 150, 150, 0.18)` with `transition: background-color 0.15s ease`; `0.2` on `.gh-icon-btn`/`.gh-burger`; `0.1` on `.gh-card-link`): native `:active` is scoped to `@media (pointer: coarse)` for touch taps, while desktop mouse/pen presses are tracked via `.is-pressed` in `assets/js/main.js` (cleared immediately on `pointerup`, `mouseup`, `dragstart`, `dragend`, `contextmenu`, `scroll`, pointer exit, and window `blur`) so mouse holds and drag-and-release never leave a sticky overlay. Inline prose links (`p`, `li`, `blockquote`, `figcaption`) remain transparent on press.
  - Bookmark/file cards and tag chips add `0.18` hover / `0.28` `.is-pressed` fills on `@media (hover: hover) and (pointer: fine)` and `0.18` `:active` fill on touch; filled buttons (`.gh-btn`, `.kg-btn`, `.gh-button-share`) use `opacity` hover and `filter: brightness(0.88)` on `.is-pressed` / touch `:active`.
- **Focus Discipline:**
  - `:focus:not(:focus-visible) { outline: none; }`; keyboard focus receives `2px solid var(--color-primary-text)` (`outline-offset: 2px`, `#fff` on dark cover backgrounds).
  - On the Ask AI page (`page-ask.hbs`), `.ai-chat-input-wrap.is-keyboard-focus:focus-within` shows the keyboard focus ring only for keyboard navigation (mouse clicks suppress the outer focus outline while keeping `border-color: var(--color-primary-text)`).

## 6. Table of Contents (`.gh-toc`, `tocbot`)

- **Desktop (`>= 992px`):**
  - Positioned in the **left** sidebar column (`grid-column: 1 / span 3; padding-right: var(--gap)`) as a sticky container (`.gh-toc-sticky`, `position: sticky; top: 2em; max-height: calc(100vh - 4rem); overflow-y: auto; overflow-x: hidden;`).
- **Structure & Styling:**
  - Landmark heading is a real `<h2 class="gh-toc-heading">On this page</h2>` (excluded from `tocbot` via `ignoreSelector: '.gh-toc-heading'`) styled at `var(--content-font-size)`, bold, `line-height: 1.7`, `margin: 0 0 16px`.
  - Links (`16px`, `line-height: 1.4`, `color: var(--color-secondary-text)`, `padding: 0.18em 0.4em; margin: 0 -0.4em; border-radius: 0.4rem`) use `display: inline-block; max-width: calc(100% + 0.8em); overflow-wrap: anywhere` so active/hover gray backgrounds fit the title text rather than stretching full sidebar width.
  - Nested lists beyond `h2` (`.gh-toc .toc-list .toc-list`) use continuous `1px solid var(--color-border)` left guide lines (`margin-left: 0; padding-left: 1.5rem`) aligned to the left edge of the parent heading's first character.
  - Active top-level entries (`.is-active-li > .is-active-link`) highlight in `font-weight: 700` and `var(--color-primary-text)`; nested active entries also render a `2px` vertical accent bar (`var(--accessible-accent-color, var(--ghost-accent-color))`) overlaid on the nested guide line (`left: calc(-1.5rem + 0.4em - 1.5px)`).

## 7. Border Radii & Components

- Buttons (`.gh-btn`, `.kg-btn`, `.kg-header-card-button`, `.gh-button-share`, `.cover-arrow`): `0.6rem` (`6px`; nav page buttons `0.8rem`; AI chat send `1rem`; `.gh-icon-btn` `0.8rem`; `.gh-navigation-link` `0.8rem`; category tags `.gh-article-tag` / `.gh-card-tag` `99px` pills).
- Dropdown menus, cards, callouts, bookmarks, file cards, post images: `0.8rem` (`8px`).
- Footer (`.gh-foot`): `padding: 3rem 0`, centered column layout on mobile (`<= 767px`), single-row space-between on desktop.
- Sodo Search (`assets/js/iframe-theme.js` + `assets/js/search.js`): triggered by `[data-ghost-search]` or `Cmd/Ctrl+K`, dynamically styled via injected stylesheet in `#sodo-search-root` iframe using the active theme surface color and `var(--font-sans)`.
