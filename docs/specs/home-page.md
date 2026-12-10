# Home page

The page at `/` ([index.astro](../../src/pages/index.astro)) fills the window height in one column: header, `main`, footer. Only `main` grows; the page itself doesn't scroll.

- **Theme:** follows the browser's light or dark preference ([theme](branding.md#theme)).
- **Header** ([Header.astro](../../src/components/Header.astro)), centered on `base-200`: the [favicon](branding.md#files) at 32 px, hidden from assistive technology, and the name as the `h1` in [Space Grotesk Bold](branding.md#type), 24 px: "Memory" in the text color, "Game" in orange 600, or orange 500 on dark.
- **Main:** fills the height between header and footer.
- **Footer** ([Footer.astro](../../src/components/Footer.astro)), centered on `base-200`, small text: "© {year} Afonso de Mori · Contact". The year is the build's. "Afonso de Mori" links to https://afonso.dev and "Contact" to https://afonso.dev/contact.
- Title "Memory Game", and the meta description "A memory card game for the browser: flip the cards and find the pairs." ([Layout.astro](../../src/layouts/Layout.astro)).
