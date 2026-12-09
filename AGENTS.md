# AGENTS.md

Guide for agents working in this repository. What the project is: [README.md](README.md).

## Read first

- [docs/workflow.md](docs/workflow.md): how we work (plan → Issue → implement, branches, commits, PRs, releases, documentation rules). [Roles](docs/workflow.md#roles) lists what needs the developer's go-ahead.
- [docs/decisions.md](docs/decisions.md): decisions and why. Read it before changing the stack or the process.
- `docs/specs/<feature>.md`: current behavior, one file per feature ([rules](docs/workflow.md#specs)).

## Environment

- VS Code devcontainer ([.devcontainer/](.devcontainer/)) with Node 24 and npm. No Docker inside the container.
- `gh` is authenticated with a fine-grained token with limited permissions. If a call is refused, tell the developer instead of working around it.
- A Cloudflare CLI (`cf`) may be available for Workers infrastructure. There is no wrangler; deploys run elsewhere ([Environments](docs/workflow.md#environments)).

## Commands

Run from the repository root.

| Command                       | What it does                                                                                                                               | Check |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| `npm install`                 | Install dependencies.                                                                                                                      |       |
| `npm run dev -- --background` | Dev server at http://localhost:4321, in the background. Manage it with `npx astro dev status`, `npx astro dev logs`, `npx astro dev stop`. |       |
| `npm run build`               | Static build to `dist/`.                                                                                                                   | ✓     |
| `npm run preview`             | Serve `dist/` locally.                                                                                                                     |       |

Every command marked **Check** must pass before a PR ([Pull requests](docs/workflow.md#pull-requests)).

## Structure

```text
src/pages/      Routes; each file is a page (index.astro → /)
public/         Static files served as-is
docs/           Workflow, decisions, specs
.devcontainer/  Development container
.vscode/        Editor settings
```

## Astro

Docs: https://docs.astro.build. Read the relevant guide before related work:

- [Routing](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Client-side scripts](https://docs.astro.build/en/guides/client-side-scripts/)
- [Styling and Tailwind](https://docs.astro.build/en/guides/styling/)
- [Testing](https://docs.astro.build/en/guides/testing/)
