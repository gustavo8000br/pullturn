# Squads

[Português brasileiro](../pt-BR/process/squads.md)

Detail of [`AGENTS.md`](../../AGENTS.md), section 2 (owner, 2026-12-26). The orchestrator picks one squad per task and says which one before dispatching. Models come from [`agent-models.yaml`](agent-models.yaml).

| Squad | When | Order | `@qa` minimum score | Extra requirements |
|---|---|---|---|---|
| **Correção** (fix) | an adjustment with no new screen and no database change | `@dev`, `@qa`, `@devops` | 8.0 | — |
| **Funcionalidade** (feature) | a new or changed capability | `@analyst` if needed, `@po`, `@sm`, `@architect`, `@ux-design-expert` (score 9.0 or more), `@dev`, `@qa`, `@devops` | 8.0 | visual test |
| **Crítico** (critical) | channel points, database, security, permissions, publishing | `@po`, `@architect`, `@data-engineer`, `@qa` test plan, `@dev`, `@qa`, `@devops` | 9.0 | Grok second opinion, real PostgreSQL, rollback plan |

- A task that fits more than one squad takes the strictest one (Crítico, then Funcionalidade).
- The squad adds to the rules of `AGENTS.md` and removes none: green CI, documentation checked, visual test and public changelog for a visible change still apply.
- The Grok review is a second opinion on top of `@qa`; it does not edit code. Without Grok quota, the orchestrator tells the owner.
- `@pm` enters only for a big decision about the direction of the product.
