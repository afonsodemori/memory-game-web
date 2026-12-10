# Decisions

Short log of decisions and why. Newest first. How to add or supersede an entry: [workflow.md](workflow.md#decisions-log).

## 2026-12-10 — Localized URLs with English at the root

- **Context:** The site needs 13 locales: en-US plus es-ES, pt-BR, fr-FR, it-IT, ca-ES, el-GR, zh-CN, hi-IN, ko-KR, de-DE, ru-RU and ja-JP, with English as the fallback (#21).
- **Decision:** Each locale has its pages under its two-letter code (`/es/`), English at the root; `/en/…` redirects to `/…` with Cloudflare's `_redirects`. Pages are built per live locale from `src/pages/[...locale]/` with `getStaticPaths` over `LOCALES` in `src/i18n/locales.ts`, not Astro's `i18n` config. Every task writes English only; translations are separate tasks, and a locale goes live in its first one ([translation.md](translation.md)).
- **Alternatives:** Astro's `i18n` routing (its preferred locale, redirects and fallback need on-demand rendering, and it adds a second list of locales in `astro.config.mjs`); `/en/` for English with `/` as a language picker (an extra hop for most visitors); all locales live at once, showing English until translated (Japanese browsers would land on English text marked as Japanese).
- **Consequences:** English is always ahead; until the next translation task, new text shows in English in the other locales. The `/en` redirect works only on Cloudflare, not in dev or preview.

## 2026-12-10 — Pick the language at / in the browser

- **Context:** Visitors to `/` who haven't chosen a language should get their browser's, and the site is static (#21).
- **Decision:** An inline script in the `<head>` of `/` picks the saved choice (`localStorage`) or the first browser language whose language and script match a live locale, and replaces the page before it paints. The language menu saves the choice.
- **Alternatives:** A Cloudflare Worker that reads a cookie or `Accept-Language` and answers with a 302 (no flash and works without JavaScript, but server code in a static site, and caching that varies by header); a module script (runs after the page paints).
- **Consequences:** Without JavaScript, `/` is English. The pick function is serialized into the page with `toString()`, so it must stay self-contained.

## 2026-12-10 — ICU messages with intl-messageformat

- **Context:** Translations must reorder placeholders and use each language's plurals and number formats, without joining strings (#21).
- **Decision:** Messages in ICU MessageFormat, formatted with `intl-messageformat` (FormatJS), a runtime dependency. It formats numbers and plurals with `Intl`.
- **Alternatives:** Paraglide JS (compiled messages, but its own message format and a build plugin); `@messageformat/core` (compiles messages with `new Function`); a hand-written ICU subset (plural, select and number formatting by hand).
- **Consequences:** About 10 KB gzipped more for the game's script, most of it the ICU parser. If that matters, pages could embed pre-parsed messages and the client could use the parser-free build.

## 2026-12-10 — Translate the name; social image and manifest per locale

- **Context:** "Memory Game" describes the game; it isn't a brand, so it is translated like any other text (#21). The social image and the web app manifest showed it in English.
- **Decision:** The name is a message, always live text; the logo is the text-free mark, and the logo SVGs with the name as outlines are gone. Each locale's social image (`/og-image.png`, `/es/og-image.png`) and manifest are built from its messages by Astro endpoints at build time. The social image draws the name with sharp's text renderer (Pango and HarfBuzz), in a font from Google Fonts downloaded during the build with only the names' glyphs; it shrinks the name or wraps it onto two lines to fit. `@types/node` becomes a dev dependency for the Node APIs this uses.
- **Alternatives:** Satori (the usual social image tool, but a new dependency and no auto-fit); committed PNGs exported by `npm run icons` (one more step to forget when a name changes); one English image and manifest for every locale.
- **Consequences:** Builds download a few small font files from Google Fonts, as they already do for Space Grotesk. A new locale's image and manifest need no extra step.

## 2026-12-10 — Load Space Grotesk with Astro's Fonts API

- **Context:** The site header shows the brand name as HTML text in Space Grotesk Bold ([branding](specs/branding.md#type)), and no web font was loaded (#18).
- **Decision:** Astro's built-in Fonts API with its Google provider: weight 700, normal style, latin subset. Astro downloads the files at build time, serves them from the site, preloads them, and generates a metric-matched fallback. Tailwind's `font-brand` class points at its CSS variable.
- **Alternatives:** A committed woff2 with the API's local provider (no network at build time, but a binary to update by hand); `@fontsource/space-grotesk` (a dependency for one weight); a Google Fonts `<link>` (a third-party request on every visit).
- **Consequences:** No new dependency, and no request to Google from visitors. Builds need network access to Google Fonts, which CI and the devcontainer have.

## 2026-12-10 — Load the cards from the CDN at runtime

- **Context:** Card images live on `cdn.memory-game.afonso.dev`, listed by category in `cards/all.json`. Categories and cards change independently of the site (#18).
- **Decision:** The browser fetches `all.json` when the page loads, and preloads each deal's images before it can be played. The build holds no card data.
- **Alternatives:** Fetch `all.json` at build time and embed it (no CORS and no loading state for the list, but new cards wait for a deploy, and every build depends on the CDN); card images in this repository (heavy, and new cards still need a deploy).
- **Consequences:** New cards and categories show up without a deploy. The page needs loading and error states. The CDN's CORS list, kept in the CDN's configuration and not in this repository, must include every origin that serves the page: production, staging, and `localhost` and `127.0.0.1` on ports 4321 and 4322 for local work.

## 2026-12-10 — Export icons with a sharp script

- **Context:** The favicon ICO and the app icon PNGs in `public/` are exports of SVG sources ([branding](specs/branding.md#files)). Exporting them by hand is easy to forget and hard to repeat.
- **Decision:** `scripts/export-icons.mjs`, run with `npm run icons`, renders them with sharp, added as a dev dependency. The exports are committed.
- **Alternatives:** The copy of sharp that Astro installs (undeclared, so an Astro update could remove it); Astro endpoints that render the icons at build time (nothing to re-export, but image code in `src/pages/` and image processing in every build); exporting by hand from a design tool (not repeatable).
- **Consequences:** After changing a source SVG, run `npm run icons` and commit the results; runs are byte-identical. sharp ships native binaries, already in the tree through Astro. The script is JavaScript with `// @ts-check`, like `astro.config.mjs`: a TypeScript script would need `@types/node`, which is not a declared dependency.
- _Superseded in part 2026-12-10 (#21): the social image is rendered per locale at build time, not exported._

## 2026-12-10 — Playwright MCP as agent tooling outside package.json

- **Context:** The devcontainer has no browser, so agents can't check layout, dark mode or the console; visual checks fell to the developer (#8, #9).
- **Decision:** A project-scoped Playwright MCP server in `.mcp.json`, run with `npx @playwright/mcp@<pinned version>` (headless, isolated Chromium). The devcontainer installs Chromium with the Playwright CLI bundled in that same version, so the browser build matches.
- **Alternatives:** `@playwright/test` as a dev dependency (end-to-end tests are a separate decision; agents still need a browser tool); Claude in Chrome or a desktop browser (only work in those clients, not in the devcontainer).
- **Consequences:** Not in `package.json` or CI. The version is pinned in `.mcp.json` and `.devcontainer/install.sh`; bump both together. Chromium and its libraries add about 700 MB to the container.

## 2026-12-09 — Install cf as a pinned dev dependency

- **Context:** CI deploys with Cloudflare's `cf` CLI, and `cloudflare.config.ts` imports from `cf/config`, so the package must be installed in the project (#4).
- **Decision:** Add `cf` to `devDependencies` and run it with `npx cf`. `npm ci` installs the version locked in `package-lock.json`, in the devcontainer and in CI.
- **Alternatives:** A global install in the devcontainer image and in CI (two versions to keep in step, and the config import still needs a local copy); `npx cf@<version>` without installing it (no types for the config).
- **Consequences:** Upgrading `cf` is an ordinary dependency bump. The devcontainer needs no extra setup.

## 2026-12-09 — Pin prettier-plugin-astro to 0.14.x

- **Context:** `prettier-plugin-astro` 1.x parses `.astro` files into a new AST that `prettier-plugin-tailwindcss` (0.8.1, the latest) can't read, so it never sorts Tailwind classes in `.astro` files (#3).
- **Decision:** Keep `prettier-plugin-astro` on `^0.14.1`, the last release on the old AST, which sorts both `class` and `class:list`.
- **Alternatives:** `prettier-plugin-astro` 1.x without class sorting in `.astro` files; a `*.astro` parser override (doesn't help: the AST is the problem).
- **Consequences:** We run an older Astro formatter. Move to 1.x once `prettier-plugin-tailwindcss` supports its AST; check that class sorting works in an `.astro` file before upgrading.

## 2026-12-09 — Version releases with SemVer tags and GitHub Releases

- **Context:** Production deploys from `main`; we need a name for what is live and a known version to roll back to.
- **Decision:** Every release is a SemVer tag on `main` with a GitHub Release whose notes are generated from the squash-merged PR titles ([Releases](workflow.md#releases)).
- **Alternatives:** CalVer tags (no bump decisions, but the version says nothing about the change); no tags (nothing names a deploy).
- **Consequences:** Conventional Commit types decide the bump. No extra tooling.

## 2026-12-10 — Deploy any branch to staging on a manual run

- **Context:** Only `develop` and `main` deployed, so a work branch couldn't be checked on staging before merging (#12).
- **Decision:** A manual CI run deploys `main` to production and any other branch to staging ([Environments](workflow.md#environments)). Pushes still deploy only `develop` and `main`.
- **Alternatives:** Per-branch preview Workers (separate URLs, but more Cloudflare config and Access rules); keep staging for `develop` only.
- **Consequences:** Staging may show a work branch instead of `develop` until the next deploy of `develop`. Tags don't deploy.

## 2026-12-09 — Deploy to Cloudflare Workers via GitHub Actions

- **Context:** The site is static and runs on Cloudflare (staging and production). The repository is public, so Actions minutes and rulesets are free.
- **Decision:** Serve the build as Cloudflare Workers static assets. GitHub Actions runs the PR checks and deploys `develop` to staging and `main` to production with Cloudflare's `cf` CLI ([Environments](workflow.md#environments)).
- **Alternatives:** Cloudflare Workers Builds (Cloudflare's Git integration; PR checks would still need a second system); Cloudflare Pages (Cloudflare recommends Workers for new projects); Wrangler (Cloudflare recommends `cf` since its 1.0 and plans to deprecate Wrangler).
- **Consequences:** CI installs a pinned `cf` version. Any Worker config goes in `cloudflare.config.ts`. The Cloudflare API token and account ID live in GitHub secrets. The CI check becomes a required status check in the ruleset. Staging stays behind Cloudflare Access.
- _Superseded in part 2026-12-10 (#12): a manual run deploys any branch to staging._

## 2026-12-09 — Agents push, open PRs and merge only when asked

- **Context:** AI agents do much of the development, with a limited GitHub token and possibly Cloudflare access.
- **Decision:** Agents work locally on their own; anything that leaves the machine or changes shared state waits for the developer's request ([Roles](workflow.md#roles)).
- **Alternatives:** Agents push and open PRs on their own (less control over what gets shared).
- **Consequences:** The developer sees local commits before anything is shared.

## 2026-12-09 — Plans in GitHub Issues, living docs in docs/

- **Context:** Any agent or developer should be able to implement a plan without re-planning, and find current behavior without reading history.
- **Decision:** An accepted plan becomes a GitHub Issue, frozen once closed. `docs/` (this log, the workflow and per-feature specs) is the source of truth, with one home per fact ([Documentation](workflow.md#documentation)).
- **Alternatives:** Documentation only in Issues and PRs (it drifts and scatters); one ADR file per decision (more files than a small project needs).
- **Consequences:** Every PR updates the docs it affects. Issues are history, not reference.

## 2026-12-09 — Git-flow-lite branching with Conventional Commits

- **Context:** Staging and production need separate sources, and the history should read as one change per line.
- **Decision:** `develop` feeds staging and `main` feeds production. Work branches squash into `develop`; releases and back-merges use merge commits; commits and PR titles follow Conventional Commits ([Branches](workflow.md#branches), [Pull requests](workflow.md#pull-requests)).
- **Alternatives:** GitHub flow (a single branch, no staging gate); full git-flow (release branches are overkill here).
- **Consequences:** Hotfixes need a back-merge into `develop`. PR titles must be valid commit messages.

## 2026-12-09 — Keep dependencies minimal

- **Context:** A small static game; every dependency is upkeep, and runtime ones add bundle weight.
- **Decision:** Add a dependency only with a reason recorded in this log ([Dependencies](workflow.md#dependencies)).
- **Alternatives:** Add libraries freely.
- **Consequences:** Platform and Astro features come first.

## 2026-12-09 — Toolchain: Node 24, npm, TypeScript strict, Vitest, Prettier

- **Context:** One toolchain for the devcontainer and CI, with type safety and consistent formatting.
- **Decision:** Node 24 with npm; TypeScript strict, checked by `astro check`; Vitest for tests; Prettier with `prettier-plugin-astro` and `prettier-plugin-tailwindcss` (sorts class names).
- **Alternatives:** pnpm (one more tool to install); Jest (Vitest reuses Astro's Vite setup); ESLint with typescript-eslint and eslint-plugin-astro (dropped: TypeScript strict, `astro check` and Prettier cover our needs without three more dev dependencies).
- **Consequences:** No ESLint in the devcontainer or the editor settings. Revisit ESLint if bugs slip through that a linter would catch.

## 2026-12-09 — Style with Tailwind and daisyUI

- **Context:** The game needs a consistent, themeable UI without hand-written component CSS.
- **Decision:** Tailwind CSS utilities with daisyUI components and themes.
- **Alternatives:** Scoped Astro styles (more CSS to write and keep consistent); Tailwind alone (buttons, modals and themes built by hand).
- **Consequences:** Markup carries class lists, sorted by Prettier.

## 2026-12-09 — Static Astro site, no backend, no UI framework

- **Context:** A memory game runs entirely in the browser; nothing needs a server.
- **Decision:** Astro with static output. Game logic in framework-free TypeScript modules, unit-tested; UI as Astro components with client-side `<script>`s.
- **Alternatives:** A React or Svelte island (a runtime dependency we don't need); plain Vite and TypeScript (no pages, layouts or components).
- **Consequences:** Any static host works. Game state lives in the browser.
