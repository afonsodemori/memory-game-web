# Home page

The page at `/` ([index.astro](../../src/pages/index.astro)) is a branded placeholder, with no game and no JavaScript.

- Full-height background: a top-to-bottom gradient from navy 900 to navy ([colors](branding.md#colors)). Navy also fills the area shown when the page is overscrolled.
- Centered in a column:
  - The [logo for dark backgrounds](branding.md#files), inlined as the `h1`, up to 36 rem wide. Its accessible name is "Memory Game".
  - The tagline "A memory card game for the browser: flip the cards and find the pairs." in indigo 100.
  - A "Coming soon" label: an orange 500 pill with navy text.
- Title "Memory Game", and the tagline as the meta description ([Layout.astro](../../src/layouts/Layout.astro)).
