# Squads

[English](../../process/squads.md)

Detalhe do [`AGENTS.md`](../../../AGENTS.md), seção 2 (proprietário, 2026-12-26). O orquestrador escolhe um squad por tarefa e diz qual antes de disparar. Os modelos vêm do [`agent-models.yaml`](../../process/agent-models.yaml).

| Squad | Quando | Ordem | Nota mínima do `@qa` | Exigências extras |
|---|---|---|---|---|
| **Correção** | ajuste sem tela nova nem mudança de banco | `@dev`, `@qa`, `@devops` | 8,0 | — |
| **Funcionalidade** | capacidade nova ou alterada | `@analyst` se preciso, `@po`, `@sm`, `@architect`, `@ux-design-expert` (score 9,0 ou mais), `@dev`, `@qa`, `@devops` | 8,0 | teste visual |
| **Crítico** | pontos do canal, banco, segurança, permissões, publicação | `@po`, `@architect`, `@data-engineer`, plano de teste do `@qa`, `@dev`, `@qa`, `@devops` | 9,0 | segunda opinião do Grok, PostgreSQL real, plano de desfazer |

- Tarefa que cabe em mais de um squad usa o mais rigoroso (Crítico, depois Funcionalidade).
- O squad soma às regras do `AGENTS.md` e não retira nenhuma: CI verde, documentação conferida, teste visual e changelog público em mudança visível continuam valendo.
- A revisão do Grok é uma segunda opinião além do `@qa`; não edita código. Sem cota do Grok, o orquestrador avisa o proprietário.
- O `@pm` entra só em decisão grande de rumo do produto.
