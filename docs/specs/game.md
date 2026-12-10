# Game

A single-player memory game in the home page's `main` area ([Game.astro](../../src/components/Game.astro)). The rules and data are framework-free TypeScript in [src/game/](../../src/game/), with no text: every text comes from the page's messages ([translation](../translation.md)). Text is quoted here in English; every locale shows its translation.

## Cards

The cards come from the CDN, loaded by the browser ([why](../decisions.md#2026-12-10--load-the-cards-from-the-cdn-at-runtime)):

| What       | URL                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| Catalog    | `https://cdn.memory-game.afonso.dev/cards/all.json`                                                           |
| Card image | `https://cdn.memory-game.afonso.dev/cards/<category>/<file>`, a square JPEG                                   |
| Card backs | `…/cards/card-back.svg` and `…/cards/card-back-on-dark.svg`, the brand [face-down card](branding.md#the-mark) |

The catalog is a list of categories: `[{ "category": "animals", "cards": ["bee.jpg", …] }, …]`. Categories and their cards change on the CDN without a deploy. Entries that aren't a non-empty `category` name with a `cards` list are skipped, as are card names that aren't non-empty text.

Names come from slugs: words split on `-` or `_`, each capitalized, without the file extension. `animals` is "Animals", `polar-bear.jpg` "Polar Bear". They are English in every locale ([languages](i18n.md#not-translated)).

## Category and difficulty

A toolbar above the board holds two selects and a Restart button, all disabled until the catalog loads. Changing a select deals a new game at once, with no confirmation, even mid-game.

- **Category:** every category with enough cards for Easy, in catalog order. The first one is selected on load.
- **Difficulty:** Medium on load. Each option shows the name and the grid: "Medium (4×4)". A difficulty that needs more pairs than the category has cards is disabled; if the selected one becomes disabled, the largest that fits is selected.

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

## Turns

- A turn is two cards. Clicking a face-down card turns it face up with a 3D flip (0.3 s); cards of the current turn get a primary ring.
- **Match:** both cards stay face up for the rest of the game.
- **Mismatch:** both stay on show for 1 s, then turn back face down. Clicking another face-down card before then turns them back at once and starts the next turn with that card.
- Clicking a card that is face up, matched or part of the mismatch on show does nothing.
- The face image is added when a card first turns up; it was preloaded with the deal, so it shows at once.

## Moves and time

The toolbar shows "Moves" and "Time" after Restart (on their own line where the toolbar is too narrow).

- **Moves:** one per turn, counted when its second card turns up, in the locale's number format.
- **Time:** `m:ss` in every locale, minutes not rolling over into hours. It starts at the deal's first flip, stops when the last pair is matched, and keeps running while the tab is hidden.
- A new deal resets both to 0 and 0:00.

## Win and restart

- When the last pair is matched, a modal dialog opens: "All pairs found!" and "12 moves in 1:23." ("1 move" for one), with "Play again" (focused) and "Close". Close, Escape or a click outside the dialog closes it, leaving the finished board.
- **Play again** and the toolbar's **Restart** deal a new game with the same category and difficulty, with no confirmation, even mid-game.

## Accessibility

- Each card is a button, in reading order inside a group labelled "Cards", playable with Tab and Enter or Space. Its label says what is visible: "Card 3", "Card 3, Bee", or "Card 3, Bee, matched". Matched cards are `aria-disabled`, so they stay focusable and focus doesn't jump.
- A polite live region announces each flip: "Bee." for the first card of a turn, then "Match: Bee." or "No match: Bee and Fox.". The win dialog is named by its title and described by its summary, so screen readers read both when it opens.
- Keyboard focus shows a primary outline.
- With reduced motion, cards turn over without the flip animation.
