# Translation

How to write the site's text and translate it. What the site does with languages: [specs/i18n.md](specs/i18n.md). Why: [decisions.md](decisions.md#2026-12-10--localized-urls-with-english-at-the-root).

## Messages

All user-facing text lives in [src/i18n/messages/](../src/i18n/messages/): `en.json` is the source, and each translation is `<code>.json`.

- `en.json`: `"key": { "message": "…", "description": "…" }`. The description is an optional note for translators: what the text is, where it shows, what each placeholder holds, any length limit.
- Translations: flat `"key": "message"`, with only keys that exist in `en.json`.
- Keys are dotted, by area: `app.`, `game.`, `difficulty.`, `footer.`, `language.`.
- Pages and components get a translator for their locale (`getTranslator(locale)` in [messages.ts](../src/i18n/messages.ts)). Client scripts get the messages they need embedded in the page as JSON (`messagesFor`) and format them with `createTranslator` ([translate.ts](../src/i18n/translate.ts)), as [Game.astro](../src/components/Game.astro) does.

### Writing messages

- Messages are [ICU MessageFormat](https://unicode-org.github.io/icu/userguide/format_parse/messages/). Never build a sentence by joining strings or fragments: put the whole sentence in one message, with named placeholders that translators may move: `"No match: {first} and {second}."`.
- Numbers, dates, plurals and lists go through `Intl` or ICU: `{count, plural, one {# move} other {# moves}}`, `{n, number}`, `{d, date, medium}`, `Intl.ListFormat`. Never format them by hand.
- A label and a value (`Moves 12`) are better than a sentence built around a number: languages that inflect nouns don't have to.
- No markup in messages: `<` is plain text.
- `app.nameAccent` (optional) is the part of `app.name` shown in orange; it must appear in the name as written. Without it, the name is one color. `app.shortName` is at most 12 characters.
- Tests check every locale file: it parses, uses only English keys, has the same placeholders as English, its accent is part of its name, and its short name fits.

### Adding or changing text

Every task writes its text in English only, in `en.json`. Translations are separate tasks ([Planning translations](#planning-translations)).

- **New text:** a new key in `en.json`, with a description when the text alone doesn't say where it shows or what a placeholder holds.
- **Changed wording, same meaning** (a typo, a better word): edit the English message; translations stay.
- **Changed meaning:** use a new key and delete the old one from every file, so the change shows as missing in every translation.
- **Removed text:** delete the key from `en.json` and from every translation.

## Planning translations

`npm run i18n:status` lists, for each translation, the keys it is missing. Plan from it:

- One task per locale when many keys are missing, as for a locale's first translation.
- When only a few are missing, one task may cover several locales.

A translation task follows the [style guide](#style-guide) for its locale and checks the result at phone width ([Taking a locale live](#taking-a-locale-live), last steps).

## Taking a locale live

A locale's first translation task:

1. Translate every key into `src/i18n/messages/<code>.json`. Review the starting name in [Locales](#locales) for naturalness; set `app.nameAccent` if a part of the name should be orange, and an `app.shortName` within 12 characters.
2. Add the locale to `LOCALES` in [locales.ts](../src/i18n/locales.ts): code, tag, name and social image font from [Locales](#locales).
3. Add its CSS, if [Typography](#typography) lists any.
4. Update [specs/i18n.md](specs/i18n.md#locales) (the table of live locales), and in [Locales](#locales) here, replace "starting name" with the name chosen.
5. Check with Playwright ([AGENTS.md](../AGENTS.md#environment)), at desktop and phone widths, in light and dark mode: `/<code>/`, the header name, the toolbar and the win dialog, with no clipped or overflowing text. Check `dist/<code>/og-image.png` and `dist/<code>/manifest.webmanifest` after `npm run build`.

## Locales

| Code | Tag   | Name      | Address        | Social image font    | Name                                   |
| ---- | ----- | --------- | -------------- | -------------------- | -------------------------------------- |
| en   | en-US | English   | you            | Space Grotesk        | Memory Game (accent "Game")            |
| es   | es-ES | Español   | tú (vosotros)  | Space Grotesk        | Juego de memoria (accent "memoria")    |
| pt   | pt-BR | Português | você           | Space Grotesk        | Jogo da memória (accent "memória")     |
| fr   | fr-FR | Français  | tu             | Space Grotesk        | Jeu de mémoire (accent "mémoire")      |
| it   | it-IT | Italiano  | tu             | Space Grotesk        | Gioco della memoria (accent "memoria") |
| ca   | ca-ES | Català    | tu (vosaltres) | Space Grotesk        | Joc de memòria (accent "memòria")      |
| el   | el-GR | Ελληνικά  | εσύ            | Noto Sans            | Starting name: Παιχνίδι μνήμης         |
| zh   | zh-CN | 简体中文  | 你             | Noto Sans SC         | Starting name: 记忆翻牌                |
| hi   | hi-IN | हिन्दी     | आप             | Noto Sans Devanagari | Starting name: मेमोरी गेम                |
| ko   | ko-KR | 한국어    | 해요체         | Noto Sans KR         | Starting name: 카드 짝 맞추기          |
| de   | de-DE | Deutsch   | du             | Space Grotesk        | Starting name: Gedächtnisspiel         |
| ru   | ru-RU | Русский   | вы             | Noto Sans            | Starting name: Найди пару              |
| ja   | ja-JP | 日本語    | です/ます      | Noto Sans JP         | Starting name: 神経衰弱                |

The social image font draws the name in the [social image](specs/branding.md#social-image): Space Grotesk, the brand type, for the Latin alphabet; the Noto Sans family that has the script otherwise.

## Style guide

A casual game: friendly and short. One tone per language, the one in [Locales](#locales), everywhere.

### Every language

- Address the player as the table says, and never assume their gender: rephrase ("We're glad you're here", not "Welcome, player!"). No slashes, asterisks, middle dots or schwa.
- Titles and buttons in sentence case, unless the language says otherwise below.
- Expect text 20–35% longer than English in German, French, Greek and Russian. CJK text is narrower but needs more line height.

### Per language

- **en:** Buttons are imperative verbs ("Play again", "Restart"). Contractions are fine ("Couldn't load the cards."). US spelling (color, favorite). Dates with a month name (`dateStyle: "medium"`), never 10/12/2026; 12-hour clock. Plurals: one, other.
- **es:** tú; the plural you is vosotros ("Jugad"), never ustedes. Buttons in the infinitive ("Volver a jugar", "Empezar partida"); instructions in the tú imperative ("Toca una carta"). Opening ¡ and ¿. Months and weekdays lowercase. Spain's vocabulary: móvil, ordenador, vale, partida (not juego for one round). "Te damos la bienvenida", not "Bienvenido/a".
- **pt:** você, conjugated in the 3rd person ("Você venceu!"); never tu or o senhor. Buttons in the infinitive ("Jogar novamente", "Começar"); instructions in the imperative ("Toque em uma carta"). Brazilian words: tela, celular, usuário, arquivo, salvar (not ecrã, telemóvel, utilizador, ficheiro, guardar). "Boas-vindas!", not "Bem-vindo(a)"; rephrase around "o usuário". Plural rules treat 0 as singular: add `=0` where it reads wrong.
- **fr:** tu. Buttons in the infinitive ("Rejouer", "Commencer la partie"); instructions in the tu imperative ("Retourne deux cartes"). A no-break space before `:`, a narrow no-break space (U+202F) before `; ! ?`; « guillemets » with spaces inside; accents on capitals ("À", "État"). Sentence case, never Title Case. 0 and 1 are both `one` ("0 point"). No point médian (joueur·euse): rephrase.
- **it:** tu. Buttons and instructions in the imperative ("Gioca ancora", "Riprova", "Tocca una carta"), not the infinitive. Elision (l'utente, un'app, dell') rules out joining strings: whole phrases only. Correct accents ("perché", "è"); capital È, never E'. "Ti diamo il benvenuto", not "Benvenuto/a"; no schwa or asterisks. English loanwords are fine (app, online, record).
- **ca:** tu; the plural you is vosaltres ("Jugueu"). Buttons and instructions in the imperative ("Torna a jugar", "Comença", "Cancel·la"). The punt volat is U+00B7 (l·l), never a period. Apostrophes and contractions (l', d', al, del, pel) rule out joining strings. No Spanish-isms: d'acord, not vale; no bueno or pues. "Et donem la benvinguda".
- **el:** εσύ. Greek has no infinitive: buttons are verbal nouns ("Έναρξη", "Νέο παιχνίδι"); instructions in the imperative ("Πάτα", "Διάλεξε δύο κάρτες"). No adjective or participle about the player, since they're gendered ("Είσαι έτοιμος;"): rephrase ("Ξεκινάμε;"). No ALL CAPS: accents drop. The question mark is `;`. Final ς differs from σ.
- **zh:** Simplified characters, 你. Buttons are 2–4-character verb–object phrases ("开始游戏", "再玩一次", "确定"). Full-width punctuation `，。！？：“”`; no spaces between words, but a space between Chinese and Latin letters or digits ("共 12 对"). No plural forms (`other` only); use measure words ("5 张卡片"). No italics, little bold. Large numbers group by 万. Avoid 他/她. Dates as 2026年12月10日, 24-hour clock.
- **hi:** आप, never तू or तुम. Buttons and instructions in the -ें form ("फिर से खेलें", "कार्ड चुनें", "शुरू करें"). Everyday Hindi with English loanwords in Devanagari (ऐप, स्कोर, सेटिंग्स), not Sanskritized terms. With आप, the masculine plural is the accepted default ("आप जीत गए!"). Western digits (0–9), lakh grouping (1,00,000) through `Intl`. Never split text by character: conjuncts and vowel signs break. 0 and 1 are both `one`.
- **ko:** 해요체 throughout. Never 당신: leave out "you". Buttons in the -하기 form or a noun ("시작하기", "다시 하기", "확인"); instructions with -세요 ("카드를 탭하세요"). Particles depend on the previous word's last sound (을/를, 이/가, 은/는): after a placeholder, write 을(를) or restructure. Counters: "카드 5장"; no plurals. Large numbers group by 만.
- **de:** du, lowercase. Buttons in the infinitive ("Nochmal spielen", "Spiel starten"); instructions in the du imperative ("Tippe auf eine Karte"). Nouns are capitalized, in sentence case too. No gender star (Spieler\*innen): use neutral forms (Spielende, alle) or address the player. „…" quotes and ß. Long compounds: `&shy;` where they would overflow.
- **ru:** вы, lowercase; it also avoids the gendered past tense of ты ("Вы выиграли!"). Buttons in the perfective infinitive ("Начать игру", "Сыграть ещё раз"); instructions in the вы imperative ("Нажмите на карточку"). Plurals: one, few, many (1 карточка, 2 карточки, 5 карточек, 21 карточка). Nouns change with case: prefer labels ("Ходы: 12") to sentences around a placeholder. «Ёлочки» quotes.
- **ja:** です/ます, no heavy 敬語. Never あなた: leave out the subject. Buttons as nouns or the dictionary form ("スタート", "もう一度遊ぶ", "閉じる"); instructions with 〜してください ("カードを2枚めくってください"). Loanwords in katakana, with the modern long vowel (コンピューター). Full-width 、。「」; no spaces between words. Counters: "5枚"; no plurals. No italics.

## Typography

CSS a locale needs, added to [global.css](../src/styles/global.css) with `:lang()` when it goes live:

- **ja:** `line-break: strict; word-break: auto-phrase`.
- **ko:** `word-break: keep-all`.
- **zh, ja, ko, hi:** more line height where text wraps.
- **de:** `hyphens: auto` on running text, never on buttons or labels.
- **All non-Latin scripts:** check the header name. It is set in Space Grotesk with −0.02 em tracking ([branding](specs/branding.md#type)); Space Grotesk has no Greek, Cyrillic, CJK or Devanagari, so these fall back to the system font, and the tracking may need resetting.
