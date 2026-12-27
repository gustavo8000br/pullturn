# Relayed authorizations

[Português brasileiro](../../decisoes_humanas/concluidas/autorizacoes-repassadas.md)

Owner authorizations relayed to `@devops` for PRs of rules, governance, workflows and permissions. Rule: [review and merge](../../process/review-and-merge.md), section 4. One entry per PR; entries are never rewritten. Do not write an entry without the owner's actual sentence.

| Date | PR | Owner's sentence (verbatim) | Exact scope | Relayed by | How to undo |
|---|---|---|---|---|---|
| 2026-12-26 | #239 | "resolva isso, ele não deve mais recusar, é uma autorização expressa minha para permitir o papel de um devops de verdade" / "depois dessas tarefas e tudo mergeado, pare pois so vamos voltar ao trabalho depois do ano novo" | Rules for `@devops`, `@po`/`@pm`, `@squad-creator` and squads: `.claude/agents/{aiox-devops,aiox-pm,aiox-po,aiox-squad-creator}.md`, `.claude/rules/agent-authority.md`, `AGENTS.md`, `docs/process/{README.md,agent-models.yaml,agent-operations.md,review-and-merge.md,squads.md}`, `docs/pt-BR/process/{README.md,agent-operations.md,review-and-merge.md,squads.md}`, `docs/human_decisions/done/HD-04-project-rules.md`, `docs/decisoes_humanas/concluidas/HD-04-regras-do-projeto.md`, `tests/unit/claude-governance-contract.test.js` | Orchestrator (coordinator) | Revert the merge of PR #239 |
