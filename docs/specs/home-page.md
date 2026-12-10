# Home page

The page at `/`, and at `/<code>/` in every other live locale ([index.astro](../../src/pages/[...locale]/index.astro), [languages](i18n.md)), fills the window height in one column: header, `main`, footer. Only `main` grows; the page itself doesn't scroll. Text is quoted in English; every locale shows its translation.

- **Theme:** follows the browser's light or dark preference ([theme](branding.md#theme)).
- **Header** ([Header.astro](../../src/components/Header.astro)), centered on `base-200`: the [favicon](branding.md#files) at 32 px, hidden from assistive technology, and the locale's name of the game (`app.name`) as the `h1` in [Space Grotesk Bold](branding.md#type), 24 px. Its accent part (`app.nameAccent`, "Game" in English) is orange 600, or orange 500 on dark; the rest is the text color. Without an accent, the whole name is the text color.
- **Main:** fills the height between header and footer.
- **Footer** ([Footer.astro](../../src/components/Footer.astro)), centered on `base-200`, small text: "© {year} Afonso de Mori · Contact", then "·" and the [language menu](i18n.md#language-menu) once two or more locales are live. Below 640 px wide (Tailwind's `sm`), the menu takes a line of its own, without the "·", so no line starts or ends with a separator in any language. The year is the build's. "Afonso de Mori" links to https://afonso.dev and "Contact" to https://afonso.dev/contact.
- Title: the name of the game. Meta description: "A memory card game for the browser: flip the cards and find the pairs." ([Layout.astro](../../src/layouts/Layout.astro)).
