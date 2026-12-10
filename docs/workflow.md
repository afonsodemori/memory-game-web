# Workflow

How we work on this project. The reasons behind these rules are in [decisions.md](decisions.md).

## Roles

- **Developer:** brings ideas, accepts plans, reviews and merges.
- **Agent** (AI): may create branches, commit, edit docs, open Issues for accepted plans, and edit or comment on open Issues.
- Agents do the following **only when the developer asks**: push, open a PR, merge a PR, tag or publish a release, change Cloudflare infrastructure (`cf`).

## Flow

1. **Plan.** The developer starts in Plan mode with an idea, a brainstorm or a well-defined feature. The agent asks questions and challenges anything unusual.
2. **Issue.** When the plan is accepted, the agent opens a GitHub Issue holding it ([Issues](#issues)).
3. **Implement.** "Implement #N" is enough for any agent or developer, with no re-planning: branch off `develop` ([Branches](#branches)), write code and tests, write any new text in English only ([Translations](#translations)), update the docs ([Documentation](#documentation)), run the checks, commit ([Commits](#commits)). If the plan no longer fits the code or the docs, stop and ask; record the agreed change as a comment on the Issue.
4. **Push and PR**, when the developer asks ([Pull requests](#pull-requests)).
5. **Merge.** The developer merges, or the agent when asked.

## Issues

- **Title:** short and plain. **Body:** the accepted plan: Context, Approach, Files, Docs to update, Verification.
- **Labels** by change type: `enhancement` (feature), `bug` (fix), `documentation` (docs), `chore` (tooling, CI, maintenance); add `accessibility` when it applies. Use a milestone if one fits. Ask before creating labels or milestones.
- While open, an Issue may be edited or commented on. Once closed, it is a frozen snapshot of the plan: never update it to reflect later changes; open a new Issue that references it. The living documentation is `docs/` ([Documentation](#documentation)).

## Translations

Every task writes its text in en-US only. Translating it is a separate task: one per locale when many keys are missing, or one for several locales when few are. How to write, translate and plan: [translation.md](translation.md).

## Branches

| Branch                  | Role                                                                                                    | Branches off | PRs into  |
| ----------------------- | ------------------------------------------------------------------------------------------------------- | ------------ | --------- |
| `main`                  | Production ([Environments](#environments)).                                                             | —            | —         |
| `develop`               | Integration and default branch; staging ([Environments](#environments)).                                | —            | —         |
| `<type>/<issue>-<slug>` | Work. `<type>` is `feature`, `fix`, `chore`, `docs`, `refactor` or `test`, e.g. `feature/12-card-flip`. | `develop`    | `develop` |
| `hotfix/<issue>-<slug>` | Urgent production fix.                                                                                  | `main`       | `main`    |

A repository ruleset protects `main` and `develop`: changes land only through PRs that pass the `build` status check ([Pull requests](#pull-requests)), with no force-push and no deletion. Rebase-merge is disabled, and merged head branches are deleted automatically.

## Commits

[Conventional Commits 1.0](https://www.conventionalcommits.org/en/v1.0.0/): `type(scope)!: summary`. Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `style`, `perf`, `build`, `ci`, `revert`. The scope is optional; `!` marks a breaking change. Keep commits small and focused.

## Pull requests

- **Title:** a Conventional Commit. A squash-merge uses the PR title and body as the commit on the target branch (repository setting).
- **Body:** what and why, `Closes #N`, and how it was verified.
- **Same PR:** the code, its tests, and every doc the change affects ([Documentation](#documentation)).
- **Before opening:** every check in [AGENTS.md → Commands](../AGENTS.md#commands) passes. The `build` job of the [CI workflow](../.github/workflows/ci.yml) runs them again on every PR, then a dry-run deploy.

| PR                                                            | Merge method                         |
| ------------------------------------------------------------- | ------------------------------------ |
| Work branch → `develop`                                       | Squash (`gh pr merge --squash`)      |
| Hotfix → `main`                                               | Squash (`gh pr merge --squash`)      |
| Release `develop` → `main`, and back-merge `main` → `develop` | Merge commit (`gh pr merge --merge`) |

`Closes #N` closes the Issue when the change reaches `develop`, the default branch: on merge for work branches, on the back-merge for hotfixes.

## Releases

A release is a [SemVer](https://semver.org/) tag `vX.Y.Z` on `main` with a GitHub Release. Bump from the commits since the last tag: breaking change → major, `feat` → minor, anything else → patch. Before `1.0.0`, a breaking change bumps the minor version.

**Release:**

1. Open a PR `develop` → `main` titled `chore(release): vX.Y.Z` and merge it with a merge commit.
2. `gh release create vX.Y.Z --target main --generate-notes`

**Hotfix:**

1. Branch `hotfix/<issue>-<slug>` off `main`, PR it into `main`, and squash-merge.
2. Release a patch version (step 2 above).
3. Open a PR `main` → `develop` and merge it with a merge commit.

## Environments

| Environment | URL                                    | Deploys from                          | Access                  |
| ----------- | -------------------------------------- | ------------------------------------- | ----------------------- |
| Staging     | https://memory-game.staging.afonso.dev | `develop`, or any branch run manually | Cloudflare Access login |
| Production  | https://memory-game.afonso.dev         | `main`                                | Public                  |

The [CI workflow](../.github/workflows/ci.yml) deploys with `cf` on every push to `develop` or `main` ([why](decisions.md#2026-12-09--deploy-to-cloudflare-workers-via-github-actions)). To redeploy, or to preview another branch on staging, run the workflow manually on that branch (**Actions → CI → Run workflow**): `main` deploys to production, any other branch to staging, where it stays until the next deploy of `develop` (#12). Agents can't pass Cloudflare Access; they verify against a local build ([Commands](../AGENTS.md#commands)).

## Documentation

`docs/` is the source of truth. Code and the docs it affects change in the same PR.

| Where                            | Holds                                                       |
| -------------------------------- | ----------------------------------------------------------- |
| [README.md](../README.md)        | Entry point for people.                                     |
| [AGENTS.md](../AGENTS.md)        | Entry point for agents: environment, commands, structure.   |
| [workflow.md](workflow.md)       | How we work (this file).                                    |
| [decisions.md](decisions.md)     | Log of decisions and why.                                   |
| [translation.md](translation.md) | Writing and translating text; the style guide per language. |
| `docs/specs/<feature>.md`        | Current behavior of one feature.                            |
| GitHub Issues                    | Plans, frozen once closed ([Issues](#issues)).              |

- Each fact has one home. Everywhere else, link to it with a relative link to the section anchor, e.g. `[merge methods](workflow.md#pull-requests)`, instead of restating it.
- Write concisely.

### Decisions log

- Newest entry first, in this format:

  ```markdown
  ## YYYY-MM-DD — Title

  - **Context:** …
  - **Decision:** …
  - **Alternatives:** …
  - **Consequences:** …
  ```

- Add an entry for stack, architecture or process changes, new dependencies ([Dependencies](#dependencies)), and anything a later reader would question.
- Never delete or rewrite an entry. When a later decision replaces one, add the new entry at the top and append a last bullet to the old one: `_Superseded YYYY-MM-DD (#NN): what replaced it._` (or `_Superseded in part YYYY-MM-DD (#NN): …_`).

### Specs

- One file per feature, `docs/specs/<feature>.md` (kebab-case), never per phase or milestone.
- Describe the current state only. When behavior changes, edit the sentence that no longer holds, in place.
- No changelog text: no dates, "Planned …", "replanned", "since #NN", "now", "no longer", "as before", "X is gone", step or issue tables, acceptance lists. A bare `(#NN)` naming the Issue behind a rule is fine.

### When a spec and the code disagree

Don't silently change either to match the other: sometimes the code is the bug. Work out which one is wrong, and ask the developer if it isn't clear. Fix the wrong one and record the outcome in the PR description, plus a [decisions log](#decisions-log) entry if it changes a decision.

## Dependencies

Add a dependency only with a reason, recorded in a [decisions log](#decisions-log) entry in the same PR. Prefer what Astro, the browser and Node already provide.
