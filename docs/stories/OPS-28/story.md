# OPS-28 — Static-scan rules: widen OpenGrep beyond the two current rules

[Português (pt-BR)](../../pt-BR/stories/OPS-28/story.md)

**Status:** Ready (`@po` GO 2026-12-24, 9/10); `@architect` gate done 2026-12-26; `@qa` gate pending before `@dev`. Drafted by `@sm` on 2026-11-04. **Issue:** [#107](https://github.com/gustavo8000br/subarushogun_gi_twich_bot/issues/107) (created by `@devops` before 2026-11-05 from [improvement-issue-bodies-2026-11-04.md](../../process/improvement-issue-bodies-2026-11-04.md); no issue comments).

> **Checked on 2026-12-23:** card RAI-55 is in Backlog; `.opengrep/rules.yml` has three rules.

**Source:** idea #4 of the [improvement survey](../../process/improvement-ideas-2026-11-04.md) (owner request, 2026-11-04). Evidence: `.opengrep/rules.yml` has two rules (`no-unsafe-html-sink`, `no-credential-logging`); the first already carries a plain-text match for `dangerouslySetInnerHTML` that is not a structured JSX rule and has no test. Owner decision (permanent): **OpenGrep is the only static reviewer**; the former review provider is not planned and its name is blocked by `tests/unit/aiox-static-review.test.js`.
**Related:** OPS-27 (secrets in commits, files and bodies; shared ground), OPS-24 (AC 7 makes both existing rules scan `.ts`), [improvement-actions-2026-11-04.md](../../process/improvement-actions-2026-11-04.md) (9.5 ruler, idea #4, actions AÇ-16..AÇ-20).
**Registered items:** inventory ST-21 (this story), FT-47 and FT-48 (slices); see [backlog-inventory](../../process/backlog-inventory.md).
**Coordination required:** `$aiox-po` (validation), `$aiox-architect` (rule test mechanism, which constructs the product really uses, tool ownership against OPS-27), independent `$aiox-qa` (test plan, hand mutations, the 9.5 attestation), `$aiox-devops` (issue). `$aiox-analyst` only for a GAP in a rule-test or SSRF pattern (check [research-index.md](../../research-index.md) first). `$aiox-ux-design-expert` and `$aiox-data-engineer`: not applicable (no user-facing text, no schema).

## Problem

- Two rules cannot catch the classes of defect that matter for a bot that talks to the Twitch API, a PostgreSQL database and a browser: raw SQL built from strings, dynamic code execution, requests to a URL controlled by input (SSRF), credentials written in source, HTML injection through JSX, and unsafe response headers or cookies.
- A rule without a test is a claim. Today neither rule has a positive and a negative fixture proving what it matches.
- The scan must stay one command (`npm run review:static`), editing nothing, with zero accepted-by-silence findings.

## Story

As the owner who reviews through a single static scanner,
I want OpenGrep rules for the main vulnerability classes of this product, each proven by a positive and a negative test,
so that a dangerous construct fails the gate instead of depending on a reviewer's attention.

## Scope

**In (two slices, in this order):**

- **FT-47 — injection and execution rules.** Raw SQL (unsafe Prisma raw calls and queries built by concatenation or template strings), dynamic code execution (`eval`, `new Function`, string arguments to timers), and SSRF (a server-side request whose URL comes from request input without an allowlist). Includes the rule-test mechanism (below) and the run of the whole scan over the current tree.
- **FT-48 — secrets, HTML and transport rules.** Secrets in code (hard-coded credential assignments and token-shaped literals; the family list is shared with OPS-27 and owned by whoever `@architect` names, never copied twice), `dangerouslySetInnerHTML` as a structured JSX rule (replacing the plain-text match), and headers and cookies (cookies set without `httpOnly`, `secure` or `sameSite`, wildcard CORS with credentials, only for constructs that exist in the code).
- **Rule-test mechanism** (fixed by `@architect`): either the scanner's own annotated-fixture test mode or a Vitest test that runs the scanner over fixture files. The fixtures live where the real project scan does not report them as project findings.

**Out of scope:**

- Dependency scanning (`npm audit`, SCA), DAST, runtime protection, a second scanner, Biome security rules, automatic fixes (the scanner never edits files).
- Languages other than JavaScript and TypeScript. The old review provider in any form.
- Changing product behavior to satisfy a rule other than a test-first fix of a real finding.
- Version bump, commit, push, PR, release.

## Acceptance criteria

Evidence classes stay separate: unit/rule tests, the full-tree scan, CI. Every rule starts with a failing test.

1. **Given** each new rule, **when** its positive fixture is scanned, **then** the scanner reports that rule id and `npm run review:static` exits non-zero; **given** its negative fixture (the safe form of the same construct), **then** it reports nothing.
2. **Given** each rule, **then** at least one evasion variant is a positive fixture (an alias, a destructured call, a template literal or a re-assigned value, as the construct allows).
3. **Given** the current tree, **when** `npm run review:static` runs with all rules, **then** it exits zero; every real finding is fixed test-first, every accepted finding is listed in the story evidence with its reason, and no blanket ignore covers product code.
4. **Given** each rule declares `languages: [javascript, typescript]`, **when** a `.ts` positive fixture is scanned, **then** the rule fires (it does not depend on the OPS-24 conversion having happened).
5. **Given** a rule pattern weakened by hand (one mutation per rule, recorded by `@qa`), **when** the rule tests run, **then** at least one fails.
6. **Given** `dangerouslySetInnerHTML` used as a JSX attribute, **then** the structured rule reports it, the plain-text match is removed, and the existing `no-unsafe-html-sink` fixtures still pass.
7. **Given** the rule-test files, **when** `npm test` runs, **then** they run in the normal suite, and CI keeps running `npm run review:static` in the static-analysis job.
8. **Given** `tests/unit/aiox-static-review.test.js`, **then** it still passes: the old provider name stays blocked and OpenGrep stays the only reviewer.
9. **Given** the documentation, **then** a page in English and pt-BR lists each rule, its reason, its fixtures, how to add a rule and how an accepted finding is recorded; the documentation-contract tests pass.
10. **Given** the quality gates, **then** `npm run lint`, `npm run typecheck`, `npm test`, `npm run validate:localization`, `npm run validate:version`, `npm run validate:port-denylist` and `npm run review:static` are green.

## Dependencies

- **Starts after** OPS-27 FT-45 is designed (tool ownership for secrets is fixed first); otherwise independent. Order recommended by the survey: after OPS-27, OPS-30 and OPS-29.
- **OPS-24:** its FT-30 changes `languages` on the two existing rules; this story's new rules declare both languages from the start. Edit order on `.opengrep/rules.yml` is serialized by `@architect` (one write set at a time).
- **CI:** `review:static` already runs in the static-analysis job of the reusable quality gates; no workflow change is expected. If one turns out to be needed, it needs the `@architect` design and the `@devops` review.
- **Known finding classes to expect:** SQL access goes through Prisma; the product has server-side requests to the Twitch API. The baseline of the first scan decides how many fixes the story absorbs.

## Risks

1. **False positives** block the gate and invite blanket ignores. Mitigation: AC 3 (no blanket ignore), negative fixtures (AC 1).
2. **False negatives** hide behind syntax variants. Mitigation: evasion fixtures (AC 2) and hand mutation (AC 5).
3. **Rule syntax or mode differences** in the scanner version pinned in CI. Mitigation: the rule tests run against the pinned version used by the quality gates.
4. **Scope creep into product fixes.** Mitigation: a finding that needs a behavior change becomes its own test-first change recorded in the evidence.
5. **Overlap with OPS-27.** Mitigation: tool ownership is decided before FT-48.

## Complexity (estimate by `@sm`, to be confirmed by `@architect`)

Scope 3, integration 1, infrastructure 2, knowledge 3, risk 2 = **11 → STANDARD**. Difficulty **M**, priority **P2**.

## Business value

The scanner that is the only reviewer starts to cover the classes of vulnerability that would hurt a public bot, with rules whose behavior is proven rather than assumed.

## Test plan (test-first)

1. **Rule tests:** positive, negative and evasion fixture per rule, run in `npm test`.
2. **Full-tree scan:** `npm run review:static` over the real tree; findings fixed test-first or recorded with a reason.
3. **Hand mutation:** `@qa` weakens each pattern in turn and confirms a test fails.
4. **`.ts` proof:** a `.ts` positive fixture fires each rule.
5. **Gates:** the seven project gates; `@qa` issues the verdict before `@devops` commits.

## Meta 9,5 (survey of 2026-11-04)

Current score (Orion's estimate): **4.0**. Target: **9.5**. The `@qa` attests the score with the ruler of [improvement-actions-2026-11-04.md](../../process/improvement-actions-2026-11-04.md) (idea #4): coverage, automation, proof and operation must average 9.5 with none below 9.0. Exit criteria: the six classes of the survey have at least one rule each (coverage); every rule has a positive, a negative and an evasion test and one hand mutation that fails (proof, ACs 1, 2, 5); the scan of the full tree exits zero with no blanket ignore (AC 3); rules run in `npm test` and in CI (AC 7); the rule page exists in both languages (AC 9). No part depends on the owner.

## Planning gates before implementation

- [ ] `@po` validation (10 points) and GO.
- [ ] `@devops` creates the GitHub issue.
- [x] `@architect`: rule-test mechanism, rule list against the constructs the product really uses, tool ownership for secrets (with OPS-27), order against OPS-24 FT-30 on `.opengrep/rules.yml`.
- [ ] `@qa` test plan (fixtures, evasion variants, hand mutations, baseline handling).
- [ ] `@analyst` note only if a GAP exists; [research-index.md](../../research-index.md) checked first.
- [ ] UX gate: not applicable; `@po` confirms at validation.

## Definition of Done

- ACs 1 to 10 have Red-first evidence by class; accepted findings are listed with reasons.
- Quality gates green; `@qa` verdict and 9.5 attestation recorded; File List and checklists updated in English and pt-BR.

## SM draft validation (story-draft-checklist, 2026-11-04)

1. Goal and context: clear (two rules today, six classes missing, single reviewer). PASS.
2. Technical guidance: classes, languages, fixtures and the test mechanism; open points assigned to `@architect`. PASS.
3. References: survey idea #4, rules file, the static-review test, OPS-27 and OPS-24. PASS.
4. Self-containment: scope, out of scope, known overlaps stated. PASS.
5. Testing: positive, negative, evasion, mutation, `.ts`. PASS.
6. Static analysis: `npm run review:static` is the subject and a gate. PASS.
- Result: ready for `@po`. No rule text was invented; rule patterns are for `@dev` to write test-first.

## PO validation (2026-12-24, RAI-56 and RAI-57)

**GO 9/10.** Points 1-4 and 6-9 met. Half a point off on dependencies (owner of the secret family list not named) and on alignment (the Problem section counts two rules; there are three, including `financial-intent-single-writer`, which gets no new fixtures from this story).

- Order: FT-47 (RAI-56) before FT-48 (RAI-57). The OPS-27 core (`apps/infra/src/leak-check.mjs`) is on `main`.
- Current tree: `apps/api` and `apps/worker` use raw Prisma queries in many places, so the raw SQL rule must accept the parameterized tagged template (negative fixture, AC 1). No product JSX uses `dangerouslySetInnerHTML`.
- UX and `@data-engineer`: not applicable (confirmed). The card exists, so the "`@devops` creates the issue" gate is met.
- **Missing before `@dev`:** `@architect` (rule-test mechanism, rule list against real constructs, owner of the secret families, shared with OPS-27); `@qa` test plan.
- No owner decision is pending.

## Architect opinion (2026-12-26, RAI-56 and RAI-57)

`@architect` (Aria). The rule shapes below were prototyped outside the repository with OpenGrep 1.30.0 (the version pinned in CI) against small fixtures and the current `apps` tree. That proves feasibility only: it is not Red-first evidence, and `@dev` still writes each rule test-first.

### 1. Rule-test mechanism

**Decision: a Vitest test that runs the real scanner**, `tests/unit/opengrep-rules.test.js`. The scanner's own `test` mode was not chosen because AC 1 is about the exit code of the project scan.

- **Fixtures:** `.opengrep/fixtures/<rule-id>/{unsafe,safe}.<ext>`, in `.mjs` and `.ts` (`.jsx` and `.tsx` for the JSX rule). `review:static` scans only `apps`, so they are never project findings, and ESLint does not read that folder.
- **Never under `tests/`:** run from the root, OpenGrep ignores any `tests` folder by default, even with `--no-git-ignore`, and exits zero with 0 files scanned. That would be a false green. The same applies to a future `apps/**/tests` (none exists today): the test fails if one appears.
- **Annotation:** `// ruleid: <id>` on the line before each expected finding.
- **One scan** with the project's config and `--no-git-ignore --error --json`. It asserts: non-zero exit; an empty `errors`; **every** fixture in `paths.scanned`; and the set of (file, line, rule) equal to the annotations, so a missing and an extra finding both fail. A second scan, of the `safe` files only, exits zero. Compare the last segment of `check_id` (the scanner adds a path prefix).
- **Coverage guard:** a rule in `rules.yml` without fixtures fails, except `no-credential-logging` and `financial-intent-single-writer`, listed by name.
- **Scanner missing:** with `CI` set, the test **fails**; on a personal machine it is skipped with the reason shown.

**CI (changes the story's expectation of no workflow change).** The `tests` job runs `npm test` without OpenGrep; only `static-analysis` installs it. To meet AC 7, move the Cosign and OpenGrep steps, with the same pins and signature check, to a composite action `.github/actions/setup-opengrep`, used by both jobs. `ci-workflow-contract.test.js` changes with it. `@devops` reviews; serialize with the other cards that edit workflows (RAI-53, RAI-54).

### 2. Rule list

| Slice | Rule | Catches | Must accept |
| --- | --- | --- | --- |
| FT-47 | `no-unsafe-raw-sql` | `$queryRawUnsafe`, `$executeRawUnsafe` (also by `['...']` and destructured), `Prisma.raw`, `.query()` with concatenation or an interpolated template, directly or through a variable | `$queryRaw` and `$executeRaw` as tagged templates (33 uses today), `.query('... $1', [x])` |
| FT-47 | `no-dynamic-code` | `eval`, `new Function`, `Function()`, an alias of either, text passed to `setTimeout` or `setInterval` | Timers with a function |
| FT-47 | `no-request-controlled-url` (taint) | `body`, `query`, `params` or `headers` of the request reaching the URL of `fetch`, `fetchImpl`, `http(s).request` or `.get`, also destructured | Fixed URL with request data in the body |
| FT-48 | `no-dangerous-jsx-html` | JSX attribute, object property and spread | Comments and plain text |
| FT-48 | `no-credential-literal` | Non-empty literal in a property with a credential name, or as the `??` or `\|\|` fallback of such a `process.env` variable | `process.env.X`, empty text, paths such as `TLS_KEY_FILE` |
| FT-48 | `session-cookie-flags` | `set-cookie` without `HttpOnly`, `SameSite=Lax` or `Strict`, or `Secure`; also a value the rule cannot read | The current cookie in `local-session.mjs` |

- **Baseline:** no rule reports anything in the 186 files of the tree, so no product fix is expected.
- **No CORS rule:** the API sets no `Access-Control-*` header, and the scope covers only constructs that exist. Add it together with the first CORS header.
- **`no-unsafe-html-sink`:** FT-48 removes its plain-text match and gives it fixtures (it has none today). The other two existing rules do not change.
- **Cookie rule: use `metavariable-regex` on the value.** The version with `pattern-not-regex` missed the unsafe cookie and went over 60 s on the tree; the chosen one took 10 s.
- **Correction:** there is no `apps/worker`; the raw queries are all in `apps/api`.

**Known limits (for the documentation page):** taint does not cross functions; `Secure` is recognized by the word, so the unit test of the session cookie stays the real proof; defaults in `const { DB_PASSWORD = 'x' } = process.env` are not caught.

### 3. Owner of the secret families

This confirms the boundary already fixed in OPS-27 (FT-45): **no family list is copied**.

| Layer | Owns | Does not do |
| --- | --- | --- |
| `apps/infra/src/leak-check.mjs` (OPS-27) | **Only owner** of the 13 literal families (tokens, keys, connection strings, session links, `assigned-secret`), in files, commits and bodies | Does not analyze code |
| OpenGrep (OPS-28) | Code constructs: where the value sits (`no-credential-literal`) and where it goes (`no-credential-logging`) | No rule by token prefix or shape; the message never quotes the value |
| `permissions.deny` in `.claude/settings.json` | Stopping the agent from opening local secret files, by the `Read` tool and, since RAI-165, by common terminal commands (`.env`, `runtime-secrets/`, `*.pem`, `*.key`; list and gaps in `.claude/hooks/README.md`) | Matches command text, is not a security boundary, does not look for secrets and does not run in CI: never evidence for an AC |

- **Accepted overlap:** `clientSecret: '<long literal>'` can fail in both tools. They look at different things (name and position; shape), and neither replaces the other.
- **"Token-shaped literals" in the scope of FT-48** are met by the leak check, not by a new rule. It has only its core today, with no command, hook or CI job (FT-46, RAI-47): until then the documentation must not say token shapes are blocked. FT-48 does not wait for it.
- **Fixtures:** short fake values without digits (`'hunter'`), so they need no leak-check allowlist entry; no name covered by the deny rules or `.gitignore` (`.env*`, `*.key`, `*.pem`, `data/`).

### 4. Order and size

FT-47 (with the mechanism and the CI) → FT-48, one at a time on `.opengrep/rules.yml`. FT-30 of OPS-24 comes in any other window and changes only `languages` of the existing rules; the new ones already declare both languages. Complexity confirmed at 11 (STANDARD); FT-47 is the larger slice because of the CI. No AC changed. Missing before `@dev`: the `@qa` test plan.

## File List

- `docs/stories/OPS-28/story.md` (new)
- `docs/pt-BR/stories/OPS-28/story.md` (new)
- `docs/stories.md` and `docs/pt-BR/stories.md` (index entry)
- `docs/process/backlog-inventory.md` and `docs/process/kanban-board-design.md` and pt-BR twins (items ST-21, FT-47, FT-48)

Implementation files will be listed here by `@dev` after the gates.

## Change Log

- 2026-11-04 — `@sm` (River): story drafted from idea #4 of the improvement survey. Status Draft. Slices FT-47 and FT-48 registered.
- 2026-12-24 — `@po` (Pax): validated, GO 9/10. Status Draft → Ready.
- 2026-12-26 — `@architect` (Aria): gate done: rule-test mechanism, rule list and owner of the secret families (see "Architect opinion"). A CI change is needed. No AC or status change.
