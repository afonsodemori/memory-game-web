# Branding

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../src/assets/brand/mark-on-dark.svg">
  <img src="../../src/assets/brand/mark.svg" alt="Memory Game" height="64">
</picture>

The name, the mark, colors and type, and where each one goes.

## Name

The name describes the game, so it is translated like any other text: the `app.name` message, "Memory Game" in English, with "Game" as its accent part (`app.nameAccent`, [translation](../translation.md#writing-messages)). It is always live text (title, header, manifest, social image), never part of a source image. The logo is the [mark](#the-mark), the same in every language.

## The mark

Four cards in a 2×2 grid: a matched pair face up on the diagonal (top left, bottom right), the other two face down. Face-up cards are orange and show a white ♦. Face-down cards are navy, or indigo on dark backgrounds, with a dashed inset border.

In-game card backs use the same face-down design: `card-back.svg` and `card-back-on-dark.svg` on the card CDN ([game](game.md#cards)).

## Files

Brand sources live in `src/assets/brand/`, for components to import. Files the browser or the OS requests by URL live in `public/`, served at the site root.

| File                                                        | What                                       | Use                                                                                                 |
| ----------------------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| [mark.svg](../../src/assets/brand/mark.svg)                 | Cards only                                 | Light backgrounds, 64 px and up.                                                                    |
| [mark-on-dark.svg](../../src/assets/brand/mark-on-dark.svg) | Cards only                                 | Dark backgrounds, 64 px and up.                                                                     |
| [favicon.svg](../../public/favicon.svg)                     | Simplified mark                            | 16–48 px: browser tabs, bookmarks. Turns to the dark colors with the browser's dark mode.           |
| [favicon.ico](../../public/favicon.ico)                     | 16 and 32 px export of `favicon.svg`       | Browsers and tools that only read `/favicon.ico`. Light colors only.                                |
| [app-icon.svg](../../src/assets/brand/app-icon.svg)         | Mark on a full-bleed navy tile             | Source of the app icons.                                                                            |
| [apple-touch-icon.png](../../public/apple-touch-icon.png)   | 180 px export of `app-icon.svg`, opaque    | iOS home screen.                                                                                    |
| [icon-192.png](../../public/icon-192.png)                   | 192 px export of `app-icon.svg`, opaque    | Web app manifest.                                                                                   |
| [icon-512.png](../../public/icon-512.png)                   | 512 px export of `app-icon.svg`, opaque    | Web app manifest, also as the `maskable` icon.                                                      |
| `og-image.png`, per locale                                  | 1200 × 630, opaque, rendered at build time | Link previews (Open Graph): the [social image](#social-image). `/og-image.png`, `/es/og-image.png`… |
| `manifest.webmanifest`, per locale                          | Web app manifest, built from the messages  | For installing the site as an app in its own window (`standalone`). Below.                          |

- [Layout.astro](../../src/layouts/Layout.astro) links the favicons, `apple-touch-icon.png` and the locale's manifest, and sets the browser theme color to navy. The ICO link has `sizes="32x32"`, so Chrome picks the SVG. It also sets the Open Graph and Twitter card tags: title and description from the locale's messages, and the locale's `og-image.png`, with absolute URLs built from `site` (production) in [astro.config.mjs](../../astro.config.mjs).
- The manifest ([manifest.webmanifest.ts](../../src/pages/[...locale]/manifest.webmanifest.ts)) of each locale has its name (`app.name`), short name (`app.shortName`, at most 12 characters), description, language and start URL (`/es/`). All share `id` and `scope` `/`, so they install as one app, plus the navy theme and background colors and the app icons.
- Below 64 px, use `favicon.svg` instead of the mark: the gradients and the dashed border blur.
- In the site header, use the mark with the name as HTML text in [Space Grotesk Bold](#type): real text stays sharp, follows the theme and is translated.
- When the name is visible next to the mark, hide the mark from assistive technology (`aria-hidden="true"` or `alt=""`). Every SVG has the accessible name "Memory Game" for when a file is opened alone; on a page, give a standalone mark the locale's name as its `alt`.
- Each SVG's gradient ids start with its file name (`mark-face`), so several can be inlined on one page.
- PNG and ICO files are exports, not sources: after changing `favicon.svg` or `app-icon.svg`, run `npm run icons` ([Commands](../../AGENTS.md#commands)) and commit the results.

## Geometry

Units of the mark's 200-unit grid unless noted.

| Part             | Spec                                                                                                                                                                                          |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card             | 92 × 92, corner radius 20.                                                                                                                                                                    |
| Gap              | 16.                                                                                                                                                                                           |
| Margin           | `mark.svg` and `mark-on-dark.svg` add 20 on each side (240 × 240).                                                                                                                            |
| Face-up symbol   | White ♦, 32 wide and 44 tall, corners rounded by a 6-wide stroke; centered on the card.                                                                                                       |
| Face-down border | Dashed, inset 12, radius 8, 3 wide, white at 30% opacity (35% on dark). 24 dashes per card: `pathLength="240"`, `stroke-dasharray="6 4"`.                                                     |
| Favicon          | 32-unit grid without margin, so edges land on whole pixels at 32 px: cards 15, gap 2, radius 3.5, ♦ 6 × 8. Flat colors, no border.                                                            |
| App icon         | 512 tile. The grid, scaled to 300 wide, is centered inside the maskable safe zone (a centered circle 80% of the tile's width). Face-down border 4 wide at 40% opacity, so it shows at 180 px. |
| Mark and name    | Mark, 48 gap, then the name: cap height at most 84 (the mark is 2.4× the cap height), centered on the mark vertically by its cap height. Used by the [social image](#social-image).           |
| Clear space      | Half a card (46) around the mark.                                                                                                                                                             |

## Social image

[social-image.ts](../../src/og/social-image.ts) renders one per locale at build time ([og-image.png.ts](../../src/pages/[...locale]/og-image.png.ts)), 1200 × 630 and opaque:

- The navy 900 → navy gradient, top to bottom, with the mark and the locale's name side by side ([geometry](#geometry): the mark's cards 160 px, so a cap height of at most 67 px), centered as a group, with 80 px kept clear on every side.
- The name is white, its accent part orange 500. It is set in Space Grotesk Bold with −0.02 em tracking, or the bold Noto Sans family for its script ([translation](../translation.md#locales)), downloaded from Google Fonts during the build with only the names' glyphs.
- A name too long for one line wraps onto two, at the language's line-break points, and shrinks until it fits: never more than two lines, never past the margins.

## Colors

The brand colors are Tailwind defaults, so classes like `bg-orange-600` match them exactly.

| Color      | Hex       | Tailwind     | Use                                                                                                     |
| ---------- | --------- | ------------ | ------------------------------------------------------------------------------------------------------- |
| Orange 500 | `#F97316` | `orange-500` | Top of the face-up gradient. The name's accent on dark backgrounds. Dark theme primary.                 |
| Orange 600 | `#EA580C` | `orange-600` | Bottom of the face-up gradient; flat face-up cards in the favicon. The name's accent on light.          |
| Orange 700 | `#C2410C` | `orange-700` | Light theme primary; orange text on light backgrounds.                                                  |
| Navy       | `#1E1B4B` | `indigo-950` | Face-down cards, the name, app icon tile, browser theme color. Light theme text, dark theme background. |
| Navy 900   | `#312E81` | `indigo-900` | Top of the face-down and tile gradients. Dark theme neutral.                                            |
| Indigo 500 | `#6366F1` | `indigo-500` | Face-down cards on dark backgrounds (top of the gradient; flat in the dark-mode favicon).               |
| Indigo 600 | `#4F46E5` | `indigo-600` | Bottom of the face-down gradient on dark backgrounds.                                                   |
| Indigo 50  | `#EEF2FF` | `indigo-50`  | Light theme `base-200`.                                                                                 |
| Indigo 100 | `#E0E7FF` | `indigo-100` | Light theme `base-300`.                                                                                 |
| White      | `#FFFFFF` | `white`      | ♦ symbols, the name on dark backgrounds, light theme background.                                        |

Card gradients run from top left to bottom right; the app icon tile's runs from top to bottom.

Contrast (WCAG 2): orange 600 and white are 3.56:1, and navy on orange 600 is 4.49:1, so orange 600 is for graphics and large text only. Normal text needs 4.5:1:

- White on orange 700: 5.18:1.
- Navy on orange 500: 5.70:1.
- Navy on white, or white on navy: 15.99:1.

## Theme

Brand colors in daisyUI theme roles. Roles not listed keep daisyUI's defaults. The dark `base-200` and `base-300` are darker navy shades with no Tailwind name. [global.css](../../src/styles/global.css) applies these roles to daisyUI's `light` theme (the default) and `dark` theme (used when the browser prefers dark), and loads no other themes.

| Role              | Light                | Dark                 |
| ----------------- | -------------------- | -------------------- |
| `primary`         | Orange 700 `#C2410C` | Orange 500 `#F97316` |
| `primary-content` | White `#FFFFFF`      | Navy `#1E1B4B`       |
| `neutral`         | Navy `#1E1B4B`       | Navy 900 `#312E81`   |
| `neutral-content` | White `#FFFFFF`      | White `#FFFFFF`      |
| `base-100`        | White `#FFFFFF`      | Navy `#1E1B4B`       |
| `base-200`        | Indigo 50 `#EEF2FF`  | `#17153B`            |
| `base-300`        | Indigo 100 `#E0E7FF` | `#110F2E`            |
| `base-content`    | Navy `#1E1B4B`       | White `#FFFFFF`      |

The `-on-dark` files and the dark-mode favicon are made for dark theme backgrounds.

## Type

- **Name:** Space Grotesk Bold (700), letter spacing −0.02 em. Space Grotesk is under the SIL Open Font License.
- The site loads Space Grotesk Bold (latin only) with Astro's Fonts API in [astro.config.mjs](../../astro.config.mjs), self-hosted, and [Layout.astro](../../src/layouts/Layout.astro) preloads it. Set it with the `font-brand` class.
- Space Grotesk has no Greek, Cyrillic, CJK or Devanagari: names in those scripts fall back to the system font in the header, and use Noto Sans in the [social image](#social-image).
- **UI:** the default system font stack.
