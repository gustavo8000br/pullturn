# Autorizações repassadas

[English](../../human_decisions/done/relayed-authorizations.md)

Autorizações do proprietário repassadas ao `@devops` em PRs de regras, governança, workflows e permissões. Regra: [revisão e merge](../../pt-BR/process/review-and-merge.md), seção 4. Uma entrada por PR; entradas não são reescritas. Não escreva entrada sem a frase real do proprietário.

| Data | PR | Frase do proprietário (literal) | Escopo exato | Repassada por | Como desfazer |
|---|---|---|---|---|---|
| 2026-12-26 | #239 | "resolva isso, ele não deve mais recusar, é uma autorização expressa minha para permitir o papel de um devops de verdade" / "depois dessas tarefas e tudo mergeado, pare pois so vamos voltar ao trabalho depois do ano novo" | Regras do `@devops`, `@po`/`@pm`, `@squad-creator` e squads: `.claude/agents/{aiox-devops,aiox-pm,aiox-po,aiox-squad-creator}.md`, `.claude/rules/agent-authority.md`, `AGENTS.md`, `docs/process/{README.md,agent-models.yaml,agent-operations.md,review-and-merge.md,squads.md}`, `docs/pt-BR/process/{README.md,agent-operations.md,review-and-merge.md,squads.md}`, `docs/human_decisions/done/HD-04-project-rules.md`, `docs/decisoes_humanas/concluidas/HD-04-regras-do-projeto.md`, `tests/unit/claude-governance-contract.test.js` | Orquestrador (coordenador) | Reverter o merge do PR #239 |
