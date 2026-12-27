# PullTurn rename plan and implementation record

## Decision and compatibility

The owner chose **“Trocar tudo”** on 2026-12-24. This repository has no users beyond its owner, so the old installation will be removed and installed from scratch; no legacy data or authorization migration is required. The new public repository URL is `https://github.com/gustavo8000br/pullturn` and is intended to be renamed together with merge. The Twitch OAuth callback route and URL shape remain unchanged: `/callback` and `https://localhost:<port>/callback`.

## Implementation inventory

- Product and package identity: `package.json` and lockfile use `pullturn`; the package is private, so this changes local/workspace identity only and does not publish, transfer, or preserve an npm registry package. `.devcontainer`, environment report, READMEs and active guides use PullTurn.
- Installer files and artifacts: generated release assets use `pullturn-setup.{bat,command,sh}`; the Windows validation tool is `Validar-PullTurn.ps1`; current references and contracts follow those names. Installer titles retain “Twitch Queue Bot” in all supported languages.
- Install locations, Compose resources and image: local app/data directories, Compose project and volume names, database/service identifiers, environment variables, cookie and actor keys now use PullTurn identifiers. Image defaults and workflow/test references use `ghcr.io/gustavo8000br/pullturn`.
- Persisted identifiers: current app cookie, actor derivation prefix and other product-owned stored names use PullTurn identifiers. This is safe for the owner’s clean reinstall; no migration from old keys is implemented.
- Active repository links, README badges and release links point at `github.com/gustavo8000br/pullturn`.

## GitHub rename checklist (after merge, before next release)

1. Rename repository to `pullturn`; check primary branch remains `main`, default branch, repository visibility, transfer/redirect behavior, and local/remote URLs in all active worktrees.
2. In **Settings → Secrets and variables → Actions**, inventory repository and environment secrets/variables and verify each workflow resolves the intended names and values without copying secret values into logs or files. Check Dependabot secrets and Codespaces secrets if enabled.
3. In **Settings → Webhooks**, verify delivery URLs, active events, and recent delivery status; update external endpoints that still use the old repository URL. Check GitHub Apps and OAuth app callbacks if any are repository-specific.
4. In **Rules → Rulesets / Branch protection**, verify `main` protections, required CI and QA checks, bypass actors, and deployment restrictions survived the rename.
5. In **Packages → GHCR**, verify `ghcr.io/gustavo8000br/pullturn` exists, is public/pullable anonymously, has expected multi-arch tags and digest, and the release workflow can publish. Check package repository association, access inheritance, retention, and whether the old GHCR path redirects or needs an explicit alias; do not assume the Git repository redirect covers image pulls.
6. Check Actions runs, release permissions/assets, workflow badges, Pages or other integrations, links in release notes, and any external automation. Run a post-rename workflow and anonymous pull before publishing.

## Delivery and validation

The code and docs are prepared on this worktree without a commit. The repository rename itself and checks of GitHub Settings, webhook deliveries, rulesets, release publication, and GHCR package state can only be proven after merge/rename by an authorized owner/operator. Local validation can prove contracts and a disposable install only; it cannot prove those remote settings.

Run the requested test, lint, typecheck, `review:static`, localization, version, and port-denylist commands. When possible, build the image and install into an isolated Compose project with a disposable data volume; never touch the owner’s active resources. Check the unchanged callback and all three installer platforms.

## Local verification result

Verified on 2026-12-24: `npm test` passed (262 files, 3,824 passed, 12 skipped); lint, typecheck, static review (0 findings), localization, version and port-denylist passed. The image `ghcr.io/gustavo8000br/pullturn:dev` built locally, and a disposable Compose project using PullTurn service/database/volume identifiers reached healthy status at `/health`; its project resources were removed after the check. Local Node is 24.20.0; the runtime image build used Node 24.24.0. GitHub remote settings remain unverified until after rename.

## Historical exceptions (preserved verbatim)

Do not rewrite historical records. Exceptions include prior public and internal changelog entries; stories and their QA reports, acceptance evidence, and test transcripts under `docs/stories/` and `docs/pt-BR/stories/`; archived project records; roadmap rows and process ledgers that preserve historical GitHub issue/PR URLs, dated issue-body records, owner-decision records and QA gate snapshots; research notes and source snapshots; `docs/session-handoff.md` and `docs/pt-BR/session-handoff.md`; old release tags/assets and recorded commands/paths. Old names in those artifacts describe what was true when recorded. Active links in current docs were updated. The Git worktree/directory path itself is intentionally not renamed in this task.
