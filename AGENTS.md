# AGENTS.md

Guide for agents working in this repository. What the project is: [README.md](README.md).

## Read first

- [docs/workflow.md](docs/workflow.md): how we work (plan → Issue → implement, branches, commits, PRs, releases, documentation rules). [Roles](docs/workflow.md#roles) lists what needs the developer's go-ahead.
- [docs/decisions.md](docs/decisions.md): decisions and why. Read it before changing the stack or the process.
- `docs/specs/<feature>.md`: current behavior, one file per feature ([rules](docs/workflow.md#specs)).
- [docs/specs/branding.md](docs/specs/branding.md): logo files, icons, colors and theme. Read it before any visual or UI work.
- [docs/translation.md](docs/translation.md): messages, English first, and the style guide per language. Read it before adding or changing any user-facing text.

## Environment

- VS Code devcontainer ([.devcontainer/](.devcontainer/)) with Node 24 and npm. No Docker inside the container.
- `gh` is authenticated with a fine-grained token with limited permissions. If a call is refused, tell the developer instead of working around it.
- Playwright MCP server (`playwright`, in [.mcp.json](.mcp.json)) with headless Chromium, installed by [.devcontainer/install.sh](.devcontainer/install.sh) ([why](docs/decisions.md#2026-12-10--playwright-mcp-as-agent-tooling-outside-packagejson)). To check a page visually, start the dev server (`npm run dev -- --background`) and use the MCP tools against http://localhost:4321: screenshots, phone widths, dark mode, console. Its output (screenshots, snapshots, logs) goes to `.playwright-mcp/`, which is git-ignored; the server can't write outside the repository. The `@playwright/mcp` version is pinned in both files; bump them together.
- The game loads its cards from a CDN in the browser ([why](docs/decisions.md#2026-12-10--load-the-cards-from-the-cdn-at-runtime)). The CDN allows only `localhost` and `127.0.0.1` on ports 4321 and 4322 locally (CORS); on any other port or host, cards fail to load.
- Cloudflare's CLI `cf` is a dev dependency ([why](docs/decisions.md#2026-12-09--install-cf-as-a-pinned-dev-dependency)); run it with `npx cf`. Deploys run in CI, not from here ([Environments](docs/workflow.md#environments)).

## Commands

Run from the repository root.

| Command                       | What it does                                                                                                                               | Check |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| `npm install`                 | Install dependencies.                                                                                                                      |       |
| `npm run dev -- --background` | Dev server at http://localhost:4321, in the background. Manage it with `npx astro dev status`, `npx astro dev logs`, `npx astro dev stop`. |       |
| `npm run build`               | Static build to `dist/`.                                                                                                                   | ✓     |
| `npm run preview`             | Serve `dist/` locally.                                                                                                                     |       |
| `npm run check`               | Type-check with `astro check`.                                                                                                             | ✓     |
| `npm test`                    | Run the unit tests once (Vitest).                                                                                                          | ✓     |
| `npm run test:watch`          | Run the unit tests in watch mode.                                                                                                          |       |
| `npm run format`              | Format every file with Prettier.                                                                                                           |       |
| `npm run format:check`        | Check formatting without writing.                                                                                                          | ✓     |
| `npm run icons`               | Export the PNG and ICO icons in `public/` from their SVG sources ([branding](docs/specs/branding.md#files)).                               |       |
| `npm run i18n:status`         | List the keys each translation is missing ([translation](docs/translation.md#planning-translations)).                                      |       |

Every command marked **Check** must pass before a PR ([Pull requests](docs/workflow.md#pull-requests)).

## Structure

```text
src/pages/            Routes; [...locale]/ builds each page per live locale (/, /es/…), plus the social image and manifest
src/components/       Astro components, with their client-side scripts
src/layouts/          Page layouts (Layout.astro imports the global stylesheet)
src/styles/           global.css: Tailwind and daisyUI
src/assets/brand/     The mark (the logo) and app icon sources (docs/specs/branding.md)
src/game/             Game logic: framework-free TypeScript, no DOM, no text
src/i18n/             Locales, messages (messages/<code>.json), the translator and the language pick for /
src/og/               Social image renderer (sharp), used at build time
public/               Static files served as-is: favicons, app icons, _redirects
scripts/              export-icons.mjs (npm run icons), i18n-status.mjs (npm run i18n:status)
docs/                 Workflow, decisions, specs
.github/workflows/    CI: checks and builds every PR, deploys develop and main
cloudflare.config.ts  Worker config per environment (cf --mode staging|production)
.devcontainer/        Development container
.vscode/              Editor settings
```

Tests sit next to the code they test, as `src/**/*.test.ts`.

## Astro

Docs: https://docs.astro.build. Read the relevant guide before related work:

- [Routing](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Client-side scripts](https://docs.astro.build/en/guides/client-side-scripts/)
- [Styling and Tailwind](https://docs.astro.build/en/guides/styling/)
- [Testing](https://docs.astro.build/en/guides/testing/)
