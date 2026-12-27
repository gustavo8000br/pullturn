# AIOX Agent Roles and Project Skills Research

[Português brasileiro](../../../pt-BR/research/2026-12-26-agent-roles/README.md)

- **Date:** 2026-12-26 (`Verified on: 2026-12-26`, `Review after: 2027-03-26`, class `STD`)
- **Author:** `@analyst` (Atlas)
- **Scope:** All AIOX agent definitions in `.aiox-core/development/agents/` (excluding `devops`, already researched separately), autonomous/read-only agents in `.claude/agents/`, and project skills in `.claude/skills/`.
- **Confidence labels:** `CONFIRMED-DOC` (official external documentation or standards), `CONFIRMED-CODE` (repository files read directly), `REPORTED` (secondary community/framework source), `ASSUMPTION` (inference not yet tested in runtime).

## Summary Table

| Agent / Persona | Source | Core AIOX Role | Market Benchmark | Key Conflict / Gap with `AGENTS.md` | Short Recommendation |
|---|---|---|---|---|---|
| `@aiox-master` (Orion) | `.aiox-core/development/agents/aiox-master.md` | Master Orchestrator, Framework Developer & AIOX Method Expert | Technical Program Manager / Multi-Agent Orchestrator | Must delegate specialized work; cannot bypass `@devops` for Git/PR/Linear or `@data-engineer` for DB | Keep as sole orchestrator; enforce pre-execution authority check |
| `@analyst` (Atlas) | `.aiox-core/development/agents/analyst.md` + `.claude/agents/aiox-analyst.md` | Business Analyst, market/tech research, brainstorming | IIBA BABOK® v3 Business Analyst | Must follow Owner golden rule + `research-index.md` + `STD`/`VOL` dating before searching | Keep as research owner (`maxTurns: 150`); reuse indexed notes first |
| `@architect` (Aria) | `.aiox-core/development/agents/architect.md` + `.claude/agents/aiox-architect.md` | System Architecture, impact analysis, PRD validation | ISO/IEC/IEEE 42010 Software Architect | Overlaps with `@data-engineer` on schema/persistence; must defer DB design to Dara | Keep for architecture/ADRs and API contracts; route DB to `@data-engineer` |
| `@data-engineer` (Dara) | `.aiox-core/development/agents/data-engineer.md` + `.claude/agents/aiox-data-engineer.md` | Database schema, migrations, queries, RLS, recovery | DAMA-DMBOK v2 Data Engineer | `AGENTS.md` requires real isolated PostgreSQL (no SQLite/Prisma mocks) | Keep exclusive DB/migration authority; pair with `@dev` for app code |
| `@dev` (Dex) | `.aiox-core/development/agents/dev.md` + `.claude/agents/aiox-dev.md` | Story implementation, TDD, DoD, self-critique | Scrum Guide 2020 Developers | Cannot commit, push, open PRs, or alter DB schema without `@data-engineer` | Keep as implementation owner (`maxTurns: 120`); hand packages to `@devops` |
| `@pm` (Morgan) | `.aiox-core/development/agents/pm.md` + `.claude/agents/aiox-pm.md` | PRDs, product strategy, roadmaps, epics | SVPG Product Manager | Strong overlap with `@po`; SVPG warns splitting PM and PO weakens products | Keep for PRD/roadmap strategy; avoid duplicating backlog tasks with `@po` |
| `@po` (Pax) | `.aiox-core/development/agents/po.md` + `.claude/agents/aiox-po.md` | Story validation, backlog coherence, epic alignment | Scrum Guide 2020 Product Owner | Project override: `@po` sets `Done` after green CI + non-FAIL `@qa` (not QA) | Keep for readiness (`Draft -> Ready`) and closing; respect Linear state |
| `@qa` (Quinn) | `.aiox-core/development/agents/qa.md` + `.claude/agents/aiox-qa.md` | PR review, quality gates, edge cases, test quality | ISTQB CTFL Tester / QA Lead | Project override: does **not** rerun CI (lint/typecheck/suite); reads CI result | Keep for code/test/workflow PRs (`maxTurns: 150`); `FAIL` blocks merge |
| `@sm` (River) | `.aiox-core/development/agents/sm.md` + `.claude/agents/aiox-sm.md` | Story creation/expansion, sprint/kanban organization | Scrum Guide 2020 Scrum Master | Never implements code; Linear cards are created/synced by `@devops`, not `@sm` | Keep for drafting/expanding stories in `docs/stories/`; hand card ops to `@devops` |
| `@ux-design-expert` (Uma) | `.aiox-core/development/agents/ux-design-expert.md` + `.claude/agents/aiox-ux.md` | UX research, wireframes, Atomic Design systems, WCAG | NN/g UX Designer + Brad Frost Atomic Design + W3C WCAG | `AGENTS.md` mandates UX score >= **9.0/10** before UI implementation | Keep as mandatory UX gate before user-facing changes; separate static vs live UX |
| `@squad-creator` | `.aiox-core/development/agents/squad-creator.md` | Design, create, validate, and migrate AIOX squads | Platform / Developer Experience Engineer (internal tooling) | No `.claude/agents/` autonomous wrapper; rarely needed in single-product repo | Keep dormant on-demand; invoke only when creating/migrating squads |
| `@aiox-audit` | `.claude/agents/aiox-audit.md` | Pre-PR read-only diff triage (Haiku) | Static/Pre-review Triage Bot | Must never fix, commit, or issue PASS/FAIL/scores (CI + `@qa` own that) | Keep for fast pre-PR diff triage; dispatched only by Orion |
| `@aiox-grep` | `.claude/agents/aiox-grep.md` | Read-only symbol/reference finder (Haiku) | Code Search Scout | Read-only (`plan` mode); no writes, no verdicts | Keep for low-cost impact mapping; dispatched only by Orion |
| `@aiox-search` | `.claude/agents/aiox-search.md` | Read-only structure/dependency scout (Haiku) | Architecture Scout | Read-only (`plan` mode); no writes, no verdicts | Keep for low-cost repo orientation; dispatched only by Orion |

> **Note:** `@devops` (Gage) is intentionally excluded from full analysis here because it was already researched separately. Its project authority (Git, PRs, CI/CD, Linear cards, versioning, releases) is referenced only where other agents interact with it.

---

## Detailed Role Analysis

### 1. `@aiox-master` (Orion) — Master Orchestrator & Framework Developer
- **AIOX Definition (`CONFIRMED-CODE`):**
  - *Responsibilities:* Governs AIOX framework operations, orchestrates workflows, creates/modifies framework components (agents, tasks, workflows, templates, checklists), and routes specialized work to the right persona.
  - *Authority & Blocks:* Mandatory pre-execution check to verify exclusive agent authority before every task; must delegate specialized work by default and execute directly only for framework governance, orchestration, workflow-engine mode, or explicit `--force-execute` debugging.
  - *Key Commands:* `*help`, `*kb`, `*status`, `*guide`, `*yolo`, `*exit`, `*create`.
- **Market Benchmark (`REPORTED`):** Analogous to a Technical Program Manager combined with a multi-agent workflow orchestrator who enforces separation of duties, tracks state across specialists, and prevents unauthorized direct execution.
- **Gaps, Overlaps & Conflicts with `AGENTS.md`:** Aligned with `AGENTS.md` ("Orion is the primary persona and orchestrator of all development"). Must respect `@devops` for Git/PR/Linear, `@data-engineer` for DB, and owner approval gates for `rc`/`stable` bumps, pushes, tags, and releases.
- **Recommendation:** Keep as sole coordinator; never use Orion as a shortcut to bypass `@dev`, `@qa`, `@data-engineer`, or `@devops`.

### 2. `@analyst` (Atlas) — Business Analyst
- **AIOX Definition (`CONFIRMED-CODE`):**
  - *Responsibilities:* Market research, competitive analysis, user research, brainstorming facilitation, feasibility studies, brownfield discovery, and deep research reports. Autonomous wrapper `.claude/agents/aiox-analyst.md` runs with `model: sonnet`, `maxTurns: 150`, `memory: project`, `WebSearch`/`WebFetch`, and skill `tech-search`.
  - *Authority & Blocks:* Explicitly **NOT** for PRD creation/product strategy (`@pm`), technical architecture/tech selection (`@architect`), or story creation/sprint planning (`@sm`).
  - *Key Commands/Skills:* `tech-search`, research report workflows, `research-index.md` maintenance.
- **Market Benchmark (`CONFIRMED-DOC`):** Matches the [IIBA BABOK® Guide v3](https://www.iiba.org/career-resources/a-business-analysis-professionals-foundation-for-success/babok/) Business Analyst: enabling change by defining needs and recommending solutions that deliver value, anchored in the BACCM™ (Change, Need, Solution, Stakeholder, Value, Context).
- **Gaps, Overlaps & Conflicts with `AGENTS.md`:** Project rules add the Owner golden rule (2026-10-22) and the Research & Learning Flow (2026-11-18): check `docs/research-index.md` and `.claude/agent-memory/aiox-analyst/` first, date every row (`STD` = 3 months, `VOL` = 6 weeks), save incrementally, and update both en and pt-BR.
- **Recommendation:** Keep as exclusive deep-research owner; enforce `npm run research:stale` checks before dispatching new web searches.

### 3. `@architect` (Aria) — System Architect
- **AIOX Definition (`CONFIRMED-CODE`):**
  - *Responsibilities:* System architecture design, impact analysis, PRD validation, API contracts, technical trade-off studies, and architecture research. Autonomous wrapper `.claude/agents/aiox-architect.md` uses `model: sonnet`, `maxTurns: 60`, `memory: project`, `WebSearch`/`WebFetch`, and skill `architect-first`.
  - *Authority & Blocks:* Focuses on structural decisions and documentation before code; does not replace `@dev` implementation or `@devops` release operations.
  - *Key Skills:* `architect-first`.
- **Market Benchmark (`CONFIRMED-DOC`):** Matches the Software Architect role framed by [ISO/IEC/IEEE 42010](https://www.iso-architecture.org/42010/): addressing stakeholder concerns (ASRs) through architecture descriptions, viewpoints, views, and Architecture Decision Records (ADRs).
- **Gaps, Overlaps & Conflicts with `AGENTS.md`:** Potential overlap with `@data-engineer` on persistence and schema design. `AGENTS.md` explicitly assigns schema, Prisma, SQL migrations, constraints, indexes, transactions, and DB tests to `@data-engineer` (`@architect` may review architecture, not replace Dara).
- **Recommendation:** Keep for system boundaries, API contracts, and hardening/migration studies; always route DB design changes to `@data-engineer`.

### 4. `@data-engineer` (Dara) — Data Engineer
- **AIOX Definition (`CONFIRMED-CODE`):**
  - *Responsibilities:* Database design, schema audits, migrations, RLS policies, query optimization, transactions, concurrency, and recovery. Autonomous wrapper `.claude/agents/aiox-data-engineer.md` uses `model: sonnet`, `maxTurns: 60`, `memory: project`, and skill `checklist-runner` (no web tools).
  - *Authority & Blocks:* Exclusive DB authority; cannot push to remote or manage Git/PRs.
  - *Key Skills:* `checklist-runner`.
- **Market Benchmark (`CONFIRMED-DOC`):** Maps to [DAMA-DMBOK v2](https://www.dama.org/cpages/body-of-knowledge) knowledge areas: Data Modeling & Design, Data Storage & Operations, Data Integration & Interoperability, and Data Quality/Governance.
- **Gaps, Overlaps & Conflicts with `AGENTS.md`:** `AGENTS.md` reinforces Dara globally: PostgreSQL guarantees require isolated real PostgreSQL with real migrations (never SQLite or Prisma mocks), and schema changes on persistent databases require target verification and rollback/snapshot plans.
- **Recommendation:** Maintain strict DB ownership; pair `@data-engineer` (schema/migration plan) with `@dev` (delegated application code).

### 5. `@dev` (Dex) — Senior Developer
- **AIOX Definition (`CONFIRMED-CODE`):**
  - *Responsibilities:* Implements stories using real AIOX task files, TDD cycles, self-critique checkpoints, DoD checklists, and IDS protocol. Autonomous wrapper `.claude/agents/aiox-dev.md` runs in YOLO mode by default (`model: sonnet`, `maxTurns: 120`, `memory: project`, skills `opengrep-static-analysis` and `checklist-runner`; no web tools).
  - *Authority & Blocks:* Cannot perform Git commits, pushes, PR creation, or Linear sync (`@devops` only); cannot alter DB schema/migrations without `@data-engineer`.
  - *Key Skills:* `develop-story`, `apply-qa-fixes`, `opengrep-static-analysis`, `checklist-runner`.
- **Market Benchmark (`CONFIRMED-DOC`):** Corresponds to "Developers" in the [2020 Scrum Guide](https://scrumguides.org/scrum-guide.html): accountable for creating usable increments, planning the Sprint Backlog, adhering to the Definition of Done, and holding each other accountable for quality.
- **Gaps, Overlaps & Conflicts with `AGENTS.md`:** Default YOLO mode in `.claude/agents/aiox-dev.md` must never bypass `AGENTS.md` gates (UX score >= 9.0/10 before UI code, `@data-engineer` for DB, CI + `@qa` before merge). Also has no web tools, so must read `docs/research-index.md` notes rather than inventing technical assumptions.
- **Recommendation:** Keep as primary implementer; require explicit handoff of changed files and targeted test evidence to `@devops`.

### 6. `@pm` (Morgan) — Project / Product Manager
- **AIOX Definition (`CONFIRMED-CODE`):**
  - *Responsibilities:* Creates PRDs, defines strategic direction, roadmaps, epics, and business decisions. Autonomous wrapper `.claude/agents/aiox-pm.md` uses `model: sonnet`, `maxTurns: 60`, `memory: project`, and skill `checklist-runner` (no web tools).
  - *Authority & Blocks:* Strategic product scope; does not implement code or manage Git/Linear operations.
  - *Key Skills:* `checklist-runner`.
- **Market Benchmark (`CONFIRMED-DOC`):** Reflects the strategic half of product leadership described by [SVPG / Marty Cagan](https://www.svpg.com/product-vs-feature-teams/): vision, customer discovery, business outcomes, and roadmap strategy. Notably, SVPG warns that splitting PM (strategy) and PO (backlog) into separate disconnected roles is a common anti-pattern.
- **Gaps, Overlaps & Conflicts with `AGENTS.md`:** Significant overlap with `@po` (and partially `@sm` on epics/roadmaps). In `AGENTS.md`, roadmap cards in Linear must have a parent card and native sub-issues managed by `@devops`.
- **Recommendation:** Use `@pm` only for multi-story strategy, PRDs, and roadmap shaping; avoid duplicating tactical backlog work owned by `@po`.

### 7. `@po` (Pax) — Product Owner
- **AIOX Definition (`CONFIRMED-CODE`):**
  - *Responsibilities:* Validates story drafts (`Draft -> Ready`), manages backlog coherence, ensures epic context alignment, and closes completed stories. Autonomous wrapper `.claude/agents/aiox-po.md` uses `model: sonnet`, `maxTurns: 60`, `memory: project`, and skill `checklist-runner` (no web tools).
  - *Authority & Blocks:* Owns story readiness and acceptance coherence; does not implement code or rerun CI.
  - *Key Skills:* `validate-story-draft`, `close-story`, `checklist-runner`.
- **Market Benchmark (`CONFIRMED-DOC`):** Matches the [2020 Scrum Guide](https://scrumguides.org/scrum-guide.html) Product Owner accountability: maximizing product value, developing/communicating the Product Goal, ordering Product Backlog items, and keeping the backlog transparent and understood.
- **Gaps, Overlaps & Conflicts with `AGENTS.md`:** Project override in `close-story` explicitly states `@po` sets `Done` after green CI and non-FAIL `@qa` verdict (not QA setting Done). Also, in Linear, `@devops` updates card states after merge, and owner changes always prevail.
- **Recommendation:** Keep `@po` as the readiness gate (`Draft -> Ready`) and story-closing authority, aligned with Linear state via `@devops`.

### 8. `@qa` (Quinn) — Test Architect / QA Reviewer
- **AIOX Definition (`CONFIRMED-CODE`):**
  - *Responsibilities:* Reviews every PR with code, tests, or workflows before merge (acceptance criteria, behavior, edge cases, test quality, risk); performs spec/plan critique when requested; emits `PASS`, `CONCERNS`, or `FAIL` (`WAIVED` only by owner). Autonomous wrapper `.claude/agents/aiox-qa.md` uses `model: sonnet`, `maxTurns: 150`, `memory: project`, and skills `opengrep-static-analysis`, `checklist-runner` (no web tools).
  - *Authority & Blocks:* `FAIL` blocks merge and returns to `@dev`; any code/test/workflow change after a verdict requires re-review. **Project override (2026-12-24):** `@qa` does **not** rerun lint, typecheck, or the test suite (GitHub Actions CI does that).
  - *Key Skills:* `review-story`, `opengrep-static-analysis`, `checklist-runner`.
- **Market Benchmark (`CONFIRMED-DOC`):** Aligns with [ISTQB CTFL](https://www.istqb.org/) principles on **test independence** (moderate independence reduces author cognitive bias), static testing (reviewing specs/code), and risk-based review.
- **Gaps, Overlaps & Conflicts with `AGENTS.md`:** Previously misrecorded as "no QA gate" (corrected 2026-12-24 in `AGENTS.md`). Non-blocking `CONCERNS` must become Linear cards created by `@devops`. Docs-only PRs skip `@qa`.
- **Recommendation:** Keep as mandatory independent PR reviewer for code/test/workflow changes; record verdict with reviewed commit SHA in `docs/qa/gates/` and story QA Results (en + pt-BR).

### 9. `@sm` (River) — Scrum Master
- **AIOX Definition (`CONFIRMED-CODE`):**
  - *Responsibilities:* Creates and expands stories using real AIOX task files and templates; organizes flow and execution planning. Autonomous wrapper `.claude/agents/aiox-sm.md` uses `model: sonnet`, `maxTurns: 60`, `memory: project`, and skill `checklist-runner` (no web tools).
  - *Authority & Blocks:* Explicitly **never implements code**.
  - *Key Skills:* `checklist-runner`.
- **Market Benchmark (`CONFIRMED-DOC`):** Matches the [2020 Scrum Guide](https://scrumguides.org/scrum-guide.html) Scrum Master accountability: establishing Scrum theory/practice, coaching self-management, removing impediments, and ensuring productive events.
- **Gaps, Overlaps & Conflicts with `AGENTS.md`:** Note 19 in `research-index.md` originally framed `@sm` organizing GitHub Projects v2, which has since been replaced by Linear (2026-12-23), where `@devops` creates and syncs cards.
- **Recommendation:** Keep `@sm` focused on authoring/expanding bilingual story files in `docs/stories/`; delegate Linear card creation/updates to `@devops`.

### 10. `@ux-design-expert` (Uma) — UX/UI Designer & Design System Architect
- **AIOX Definition (`CONFIRMED-CODE`):**
  - *Responsibilities:* Complete 5-phase design workflow (hybrid Sally + Brad Frost persona): (1) UX research & wireframes, (2) brownfield design system audit, (3) design tokens & setup (DTCG, Tailwind, Shadcn), (4) Atomic Design component building, (5) quality assurance/accessibility. Autonomous wrapper `.claude/agents/aiox-ux.md` uses `model: sonnet`, `maxTurns: 60`, `memory: project`, and skill `checklist-runner` (no web tools).
  - *Authority & Blocks:* `AGENTS.md` mandates UX planning/review with `aiox-ux-design-expert` and a minimum score of **9.0/10** before implementing user-facing UI/copy changes.
  - *Key Commands:* `*research`, `*wireframe`, `*create-front-end-spec`, `*audit`, `*consolidate`, `*shock-report`, `*tokenize`, `*export-dtcg`.
- **Market Benchmark (`CONFIRMED-DOC`):** Combines [Nielsen Norman Group](https://www.nngroup.com/) UX research/usability practices, [Brad Frost's Atomic Design](https://bradfrost.com/blog/post/atomic-web-design/) (atoms -> molecules -> organisms -> templates -> pages), and W3C WCAG AA accessibility standards.
- **Gaps, Overlaps & Conflicts with `AGENTS.md`:** Must explicitly distinguish static review from browser, visual, assistive-tech, or user validation. Since `aiox-ux` has no web tools, it relies on existing UX briefs in `docs/research-index.md`.
- **Recommendation:** Keep as mandatory UX gate prior to any UI/panel/overlay/copy implementation; always record exact review scope alongside the 0–10 score.

### 11. `@squad-creator` — Squad Designer & Validator
- **AIOX Definition (`CONFIRMED-CODE`):**
  - *Responsibilities:* Designs, creates, validates (JSON Schema + AIOX standards), lists, and migrates AIOX squads using task-first architecture and 3-level distribution (Local, `aiox-squads`, Synkra API).
  - *Authority & Blocks:* Framework/meta-tooling scope; **no** autonomous wrapper in `.claude/agents/`.
  - *Key Commands:* `*design-squad`, `*create-squad`, `*validate-squad`, `*list-squads`, `*migrate-squad`.
- **Market Benchmark (`ASSUMPTION`):** Closest to an internal Platform / Developer Experience (DevEx) tooling role that scaffolds and validates standardized multi-agent team bundles.
- **Gaps, Overlaps & Conflicts with `AGENTS.md`:** Unused in day-to-day product delivery for this repository. Does not bypass `@devops` or `AGENTS.md` rules when creating files.
- **Recommendation:** Keep dormant; invoke only if the owner decides to package or migrate reusable AIOX squads.

### 12. Read-Only Haiku Support Agents (`.claude/agents/` only)
These three lightweight agents exist only in `.claude/agents/` (`model: haiku`, `permissionMode: plan`, `omitClaudeMd: true`, writes and web explicitly disallowed) and are dispatched **only by Orion**:
- **`aiox-audit` (`maxTurns: 40`):** Pre-PR read-only diff triage returning `file:line`, severity, and recommendation. Never fixes, commits, or emits `PASS`/`FAIL`/scores (CI + `@qa` own that).
- **`aiox-grep` (`maxTurns: 20`):** Locates definitions, call sites, imports, catalog keys, and files a change would touch (including contract tests and en/pt-BR docs).
- **`aiox-search` (`maxTurns: 25`):** Maps folders, modules, entry points, and dependencies with `file:line` evidence. No writes, no Git writes, no verdicts.

---

## Project Skills Inventory (`.claude/skills/`)

| Skill | Primary User / Agent | Purpose | Project Override / Notes |
|---|---|---|---|
| `AIOX` (dir: `agents/`) | Framework / All agents | Holds bundled AIOX agent definitions referenced by skills | No `SKILL.md`; directory container |
| `aiox-commit` | `@devops` only | Creates local conventional commit with explicit pathspec; never pushes | Enforced by Git authority guard |
| `apply-qa-fixes` | `@dev` | Remediates `@qa` (`FAIL`) or CI findings and hands back for re-review | Never self-approves or closes |
| `architect-first` | `@architect` | Enforces design/documentation before code, zero coupling, test safety net | Core architectural philosophy |
| `checklist-runner` | `@data-engineer`, `@dev`, `@devops`, `@pm`, `@po`, `@qa`, `@sm`, `@ux-design-expert` | Generic `.md` checklist execution engine (YOLO or interactive) | Shared validation utility |
| `close-story` | `@po` | Finalizes bookkeeping for completed story | Override: green CI + non-FAIL `@qa`; `@po` sets `Done` |
| `develop-story` | `@dev` | Implements a story (`Ready -> InProgress -> ready for review`) | Task file is source of truth |
| `full-sdc` | `@aiox-master` (Orion) | End-to-end story cycle: validate -> develop -> review -> close | Override: `@devops` opens PR, CI runs, `@qa` reviews; docs-only skips review |
| `mcp-builder` | `@dev` / `@architect` | Guide for building MCP servers (Python FastMCP / Node TS SDK) | General utility skill |
| `opengrep-static-analysis` | `@dev`, `@qa`, `@devops` | Runs `npm run review:static` and reports exit status/findings | Non-zero blocks quality gate |
| `review-story` | `@qa` | PR review & gate verdict (`PASS`/`CONCERNS`/`FAIL`/`WAIVED`) | Override: do not rerun CI; `FAIL` returns to `@dev` |
| `skill-creator` | `@aiox-master` / `@squad-creator` | Guide for creating or updating Claude/AIOX skills | Meta-tooling |
| `synapse` | `@devops` (`synapse:manager`) / Orion | SYNAPSE 8-layer context engine documentation & domain management | Context rule injection |
| `tech-search` | `@analyst` | Deep research pipeline (`WebSearch` + `WebFetch` + Haiku workers) | Saves to `docs/research/{YYYY-MM-DD}-{slug}/` |
| `validate-story-draft` | `@po` | Validates story draft (`Draft -> Ready` on GO) | Task file is source of truth |
| `wave-execute` | `@aiox-master` (Orion) | Runs a wave of parallel stories via DAG + file-ownership batches | Hands merge to `@devops` |

---

## Sources & Evidence

| Source | Type | Date Checked | What It Proves | Confidence |
|---|---|---|---|---|
| `.aiox-core/development/agents/*.md` | Repo code | 2026-12-26 | AIOX personas, commands, core principles, blocks | `CONFIRMED-CODE` |
| `.claude/agents/*.md` | Repo code | 2026-12-26 | Autonomous wrappers, models, `maxTurns`, tools, skills | `CONFIRMED-CODE` |
| `.claude/skills/*/SKILL.md` | Repo code | 2026-12-26 | Skill owners, purposes, and project overrides | `CONFIRMED-CODE` |
| `AGENTS.md` | Repo rules | 2026-12-26 | Project authority overrides, Linear, CI/`@qa`, UX >= 9.0, DB | `CONFIRMED-CODE` |
| [2020 Scrum Guide](https://scrumguides.org/scrum-guide.html) | Official spec | 2026-12-26 | PO, SM, and Developers accountabilities | `CONFIRMED-DOC` |
| [SVPG — Product Manager vs Product Owner](https://www.svpg.com/product-vs-feature-teams/) | Industry authority | 2026-12-26 | PM vs PO distinction and anti-pattern warning | `CONFIRMED-DOC` |
| [IIBA BABOK® Guide v3](https://www.iiba.org/career-resources/a-business-analysis-professionals-foundation-for-success/babok/) | Official standard | 2026-12-26 | Business Analyst role & BACCM™ | `CONFIRMED-DOC` |
| [ISO/IEC/IEEE 42010](https://www.iso-architecture.org/42010/) | Official standard | 2026-12-26 | Software Architect viewpoints, views, ADRs | `CONFIRMED-DOC` |
| [DAMA-DMBOK v2](https://www.dama.org/cpages/body-of-knowledge) | Official standard | 2026-12-26 | Data Engineer knowledge areas | `CONFIRMED-DOC` |
| [ISTQB CTFL](https://www.istqb.org/) | Official standard | 2026-12-26 | QA independence, static testing, test pyramid | `CONFIRMED-DOC` |
| [Nielsen Norman Group](https://www.nngroup.com/) & [Atomic Design](https://bradfrost.com/blog/post/atomic-web-design/) | Industry authority | 2026-12-26 | UX research & Atomic Design hierarchy | `CONFIRMED-DOC` |

## Not Found / Not Verified

- `@devops` full research note is referenced by the user prompt as already done elsewhere, but no separate `devops` note appeared in `docs/research-index.md` during the `research:stale` check.
- Runtime execution of `@squad-creator` and several optional skills (`mcp-builder`, `wave-execute`) was not tested in this checkout.

## Stopping Point

Complete for desk research of all 11 remaining AIOX agents, 3 read-only Haiku agents, and 16 `.claude/skills/` entries. Next action (if desired by owner): decide whether to keep `@pm` and `@po` distinct or consolidate strategic/backlog tasks, and whether to add an autonomous wrapper or retire `@squad-creator`.
