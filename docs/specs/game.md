# Game

A single-player memory game in the home page's `main` area ([Game.astro](../../src/components/Game.astro)). The rules and data are framework-free TypeScript in [src/game/](../../src/game/).

## Cards

The cards come from the CDN, loaded by the browser ([why](../decisions.md#2026-12-10--load-the-cards-from-the-cdn-at-runtime)):

| What       | URL                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| Catalog    | `https://cdn.memory-game.afonso.dev/cards/all.json`                                                           |
| Card image | `https://cdn.memory-game.afonso.dev/cards/<category>/<file>`, a square JPEG                                   |
| Card backs | `…/cards/card-back.svg` and `…/cards/card-back-on-dark.svg`, the brand [face-down card](branding.md#the-mark) |

The catalog is a list of categories: `[{ "category": "animals", "cards": ["bee.jpg", …] }, …]`. Categories and their cards change on the CDN without a deploy. Entries that aren't a non-empty `category` name with a `cards` list are skipped, as are card names that aren't non-empty text.

Names come from slugs: words split on `-` or `_`, each capitalized, without the file extension. `animals` is "Animals", `polar-bear.jpg` "Polar Bear".

## Category and difficulty

A toolbar above the board holds two selects. Both are disabled until the catalog loads. Changing either deals a new game at once.

- **Category:** every category with enough cards for Easy, in catalog order. The first one is selected on load.
- **Difficulty:** Medium on load. A difficulty that needs more pairs than the category has cards is disabled; if the selected one becomes disabled, the largest that fits is selected.

| Difficulty | Grid  | Cards | Pairs |
| ---------- | ----- | ----- | ----- |
| Easy       | 3 × 4 | 12    | 6     |
| Medium     | 4 × 4 | 16    | 8     |
| Hard       | 4 × 6 | 24    | 12    |
| Expert     | 6 × 6 | 36    | 18    |
| Insane     | 6 × 8 | 48    | 24    |

## Deal

Every deal shuffles the category's cards, keeps one per pair and drops the rest, then puts each kept card in twice and shuffles again. Each game draws different cards.

The board shows a spinner while the catalog and the deal's images (card backs included) load, so cards show at once. If either fails, an alert "Couldn't load the cards." offers Retry, which loads the catalog again or deals again. A deal still loading when another starts is dropped.

## Board

- Cards are dealt face down, in a grid filling the space between the toolbar and the footer.
- **Orientation:** set at the deal from the board area's shape. Wider than tall, the grid's long side runs across (Easy is 4 columns × 3 rows); otherwise it runs down (3 × 4). It stays until the next deal, so if the window changes shape, the cards only resize and never move.
- **Size:** cards are square, as large as the board area allows, from 3 rem to 10 rem, with 0.5 rem gaps, centered. Where 3 rem cards don't fit, the board scrolls.
- **Card back:** `card-back.svg`, or `card-back-on-dark.svg` when the browser prefers dark.
- Each card is a button labelled "Card 1", "Card 2", … in reading order, inside a group labelled "Cards".
