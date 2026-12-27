# Pesquisa de Papéis dos Agentes AIOX e Skills do Projeto

[English](../../../research/2026-12-26-agent-roles/README.md)

- **Data:** 2026-12-26 (`Verificado em: 2026-12-26`, `Revisar depois de: 2027-03-26`, classe `STD`)
- **Autoria:** `@analyst` (Atlas)
- **Escopo:** Todas as definições de agentes AIOX em `.aiox-core/development/agents/` (excluindo `devops`, já pesquisado separadamente), agentes autônomos/somente-leitura em `.claude/agents/` e skills do projeto em `.claude/skills/`.
- **Rótulos de confiança:** `CONFIRMADO-DOC` (documentação oficial externa ou norma), `CONFIRMADO-CÓDIGO` (arquivos do repositório lidos diretamente), `RELATADO` (fonte comunitária/secundária), `SUPOSIÇÃO` (inferência ainda não testada em runtime).

## Tabela-Resumo

| Agente / Persona | Fonte | Papel Principal no AIOX | Referência de Mercado | Conflito / Lacuna com `AGENTS.md` | Recomendação Curta |
|---|---|---|---|---|---|
| `@aiox-master` (Orion) | `.aiox-core/development/agents/aiox-master.md` | Orquestrador Mestre, Desenvolvedor de Framework e Especialista no Método AIOX | Technical Program Manager / Orquestrador Multiagente | Deve delegar trabalho especializado; não pode contornar `@devops` (Git/PR/Linear) nem `@data-engineer` (banco) | Manter como orquestrador único; reforçar checagem pré-execução |
| `@analyst` (Atlas) | `.aiox-core/development/agents/analyst.md` + `.claude/agents/aiox-analyst.md` | Analista de Negócios, pesquisa de mercado/técnica, brainstorming | Business Analyst (IIBA BABOK® v3) | Deve seguir a regra de ouro do dono + `research-index.md` + datas `STD`/`VOL` antes de buscar | Manter como dono da pesquisa (`maxTurns: 150`); reaproveitar notas indexadas |
| `@architect` (Aria) | `.aiox-core/development/agents/architect.md` + `.claude/agents/aiox-architect.md` | Arquitetura de sistemas, análise de impacto, validação de PRD | Software Architect (ISO/IEC/IEEE 42010) | Sobrepõe `@data-engineer` em schema/persistência; deve delegar banco para Dara | Manter para arquitetura/ADRs e contratos de API; encaminhar banco ao `@data-engineer` |
| `@data-engineer` (Dara) | `.aiox-core/development/agents/data-engineer.md` + `.claude/agents/aiox-data-engineer.md` | Schema de banco, migrations, queries, RLS, recuperação | Data Engineer (DAMA-DMBOK v2) | `AGENTS.md` exige PostgreSQL real isolado (nunca SQLite/mocks de Prisma) | Manter autoridade exclusiva de banco/migrations; parear com `@dev` no código |
| `@dev` (Dex) | `.aiox-core/development/agents/dev.md` + `.claude/agents/aiox-dev.md` | Implementação de stories, TDD, DoD, autocrítica | Developers (Scrum Guide 2020) | Não pode commitar, dar push, abrir PR nem alterar schema sem `@data-engineer` | Manter como implementador (`maxTurns: 120`); entregar pacotes ao `@devops` |
| `@pm` (Morgan) | `.aiox-core/development/agents/pm.md` + `.claude/agents/aiox-pm.md` | PRDs, estratégia de produto, roadmaps, epics | Product Manager (SVPG) | Forte sobreposição com `@po`; SVPG alerta que separar PM e PO enfraquece produtos | Manter para PRD/roadmap estratégico; evitar duplicar backlog com `@po` |
| `@po` (Pax) | `.aiox-core/development/agents/po.md` + `.claude/agents/aiox-po.md` | Validação de stories, coerência de backlog, alinhamento de epic | Product Owner (Scrum Guide 2020) | Sobrescrita do projeto: `@po` marca `Done` após CI verde + `@qa` sem `FAIL` (não QA) | Manter para prontidão (`Draft -> Ready`) e fechamento; respeitar estado no Linear |
| `@qa` (Quinn) | `.aiox-core/development/agents/qa.md` + `.claude/agents/aiox-qa.md` | Revisão de PR, quality gates, casos de borda, qualidade de testes | Tester / QA Lead (ISTQB CTFL) | Sobrescrita do projeto: **não** repete o CI (lint/typecheck/suíte); lê o resultado | Manter para PRs com código/testes/workflows (`maxTurns: 150`); `FAIL` bloqueia merge |
| `@sm` (River) | `.aiox-core/development/agents/sm.md` + `.claude/agents/aiox-sm.md` | Criação/expansão de stories, organização de sprint/kanban | Scrum Master (Scrum Guide 2020) | Nunca implementa código; cards do Linear são criados/atualizados pelo `@devops` | Manter para redigir/expandir stories em `docs/stories/`; delegar Linear ao `@devops` |
| `@ux-design-expert` (Uma) | `.aiox-core/development/agents/ux-design-expert.md` + `.claude/agents/aiox-ux.md` | Pesquisa UX, wireframes, Atomic Design, WCAG | UX Designer (NN/g) + Atomic Design + W3C WCAG | `AGENTS.md` exige score UX >= **9,0/10** antes de implementar UI | Manter como gate UX obrigatório; diferenciar revisão estática de validação real |
| `@squad-creator` | `.aiox-core/development/agents/squad-creator.md` | Desenhar, criar, validar e migrar squads AIOX | Platform / DevEx Engineer (tooling interno) | Sem wrapper autônomo em `.claude/agents/`; raramente usado em repo único | Manter dormente sob demanda; ativar só ao criar/migrar squads |
| `@aiox-audit` | `.claude/agents/aiox-audit.md` | Triagem de diff somente-leitura pré-PR (Haiku) | Bot de Triagem Pré-Revisão | Nunca corrige, commita nem emite `PASS`/`FAIL`/nota (CI + `@qa` fazem isso) | Manter para triagem rápida pré-PR; despachado só pelo Orion |
| `@aiox-grep` | `.claude/agents/aiox-grep.md` | Busca somente-leitura de símbolos/referências (Haiku) | Batedor de Busca de Código | Somente leitura (`plan`); sem escrita e sem veredito | Manter para mapeamento barato de impacto; despachado só pelo Orion |
| `@aiox-search` | `.claude/agents/aiox-search.md` | Mapeamento somente-leitura de estrutura/dependências (Haiku) | Batedor de Arquitetura | Somente leitura (`plan`); sem escrita e sem veredito | Manter para orientação barata no repo; despachado só pelo Orion |

> **Nota:** `@devops` (Gage) foi intencionalmente excluído da análise completa porque já foi pesquisado separadamente. Sua autoridade no projeto (Git, PRs, CI/CD, cards do Linear, versionamento e releases) é citada apenas onde interage com outros agentes.

---

## Análise Detalhada por Papel

### 1. `@aiox-master` (Orion) — Orquestrador Mestre e Desenvolvedor de Framework
- **Definição AIOX (`CONFIRMADO-CÓDIGO`):** Governa operações do framework AIOX, orquestra workflows, cria/modifica componentes (agentes, tasks, workflows, templates, checklists) e direciona trabalho especializado à persona correta. Exige checagem pré-execução de autoridade exclusiva; executa diretamente só para governança de framework, orquestração ou depuração `--force-execute`. Comandos: `*help`, `*kb`, `*status`, `*guide`, `*yolo`, `*exit`, `*create`.
- **No mercado (`RELATADO`):** Equivale a um Technical Program Manager combinado com um orquestrador multiagente que garante segregação de funções e rastreabilidade entre especialistas.
- **Lacunas, sobreposições e conflitos com `AGENTS.md`:** Alinhado com `AGENTS.md` (Orion é a persona principal). Deve respeitar `@devops` (Git/PR/Linear), `@data-engineer` (banco) e aprovações do proprietário (`rc`/`stable`, push, tag, release).
- **Recomendação:** Manter como coordenador único; nunca usar o Orion para contornar especialistas.

### 2. `@analyst` (Atlas) — Analista de Negócios
- **Definição AIOX (`CONFIRMADO-CÓDIGO`):** Pesquisa de mercado, análise competitiva, pesquisa de usuário, brainstorming, estudos de viabilidade e relatórios de pesquisa profunda. Wrapper autônomo `.claude/agents/aiox-analyst.md` usa `model: sonnet`, `maxTurns: 150`, `memory: project`, `WebSearch`/`WebFetch` e skill `tech-search`. **Não** é para PRD/estratégia (`@pm`), arquitetura (`@architect`) nem criação de stories (`@sm`).
- **No mercado (`CONFIRMADO-DOC`):** Corresponde ao Business Analyst do [IIBA BABOK® Guide v3](https://www.iiba.org/career-resources/a-business-analysis-professionals-foundation-for-success/babok/) e ao modelo BACCM™ (Change, Need, Solution, Stakeholder, Value, Context).
- **Lacunas, sobreposições e conflitos com `AGENTS.md`:** As regras do projeto adicionam a regra de ouro do dono (2026-10-22) e o fluxo de pesquisa/aprendizagem (2026-11-18): consultar `docs/research-index.md` e memória antes de buscar, datar cada linha (`STD` = 3 meses, `VOL` = 6 semanas), salvar incrementalmente e manter en + pt-BR.
- **Recomendação:** Manter como dono da pesquisa profunda; checar `npm run research:stale` antes de novas buscas.

### 3. `@architect` (Aria) — Arquiteta de Sistemas
- **Definição AIOX (`CONFIRMADO-CÓDIGO`):** Desenho de arquitetura, análise de impacto, validação de PRD, contratos de API e estudos de migração. Wrapper `.claude/agents/aiox-architect.md` usa `model: sonnet`, `maxTurns: 60`, `memory: project`, `WebSearch`/`WebFetch` e skill `architect-first`.
- **No mercado (`CONFIRMADO-DOC`):** Alinha-se ao Software Architect da [ISO/IEC/IEEE 42010](https://www.iso-architecture.org/42010/): preocupações de stakeholders (ASRs), descrições de arquitetura, visões, pontos de vista e ADRs.
- **Lacunas, sobreposições e conflitos com `AGENTS.md`:** Sobrepõe `@data-engineer` em persistência/schema. `AGENTS.md` determina que schema, Prisma, migrations, constraints, índices, transações e testes de banco pertencem ao `@data-engineer` (`@architect` pode revisar, não substituir).
- **Recomendação:** Manter para limites de sistema, contratos de API e estudos técnicos; encaminhar banco ao `@data-engineer`.

### 4. `@data-engineer` (Dara) — Engenheira de Dados
- **Definição AIOX (`CONFIRMADO-CÓDIGO`):** Desenho de banco, auditorias de schema, migrations, políticas RLS, otimização de queries, transações, concorrência e recuperação. Wrapper `.claude/agents/aiox-data-engineer.md` usa `model: sonnet`, `maxTurns: 60`, `memory: project` e `checklist-runner` (sem ferramentas web).
- **No mercado (`CONFIRMADO-DOC`):** Mapeia para áreas do [DAMA-DMBOK v2](https://www.dama.org/cpages/body-of-knowledge): modelagem, armazenamento/operações, integração/interoperabilidade e qualidade/governança de dados.
- **Lacunas, sobreposições e conflitos com `AGENTS.md`:** `AGENTS.md` reforça Dara globalmente: garantias de PostgreSQL exigem PostgreSQL real isolado com migrations reais (nunca SQLite/mocks de Prisma), e mudanças de schema exigem verificação de alvo e plano de snapshot/rollback.
- **Recomendação:** Manter propriedade estrita de banco; parear `@data-engineer` (plano/migration) com `@dev` (código de aplicação).

### 5. `@dev` (Dex) — Desenvolvedor Sênior
- **Definição AIOX (`CONFIRMADO-CÓDIGO`):** Implementa stories usando task files reais, ciclos TDD, checkpoints de autocrítica, DoD e protocolo IDS. Wrapper `.claude/agents/aiox-dev.md` opera em modo YOLO por padrão (`model: sonnet`, `maxTurns: 120`, `memory: project`, skills `opengrep-static-analysis` e `checklist-runner`; sem ferramentas web).
- **No mercado (`CONFIRMADO-DOC`):** Equivale a "Developers" no [Scrum Guide 2020](https://scrumguides.org/scrum-guide.html): criar incrementos utilizáveis, planejar o Sprint Backlog, cumprir a Definition of Done e manter qualidade.
- **Lacunas, sobreposições e conflitos com `AGENTS.md`:** Não pode commitar, dar push, abrir PR ou sincronizar Linear (`@devops`), nem alterar schema sem `@data-engineer`. O modo YOLO não pode pular gates do `AGENTS.md` (UX >= 9,0/10 antes de UI, CI + `@qa` antes do merge).
- **Recomendação:** Manter como implementador principal; entregar pacote e evidências de testes dirigidos ao `@devops`.

### 6. `@pm` (Morgan) — Project / Product Manager
- **Definição AIOX (`CONFIRMADO-CÓDIGO`):** Cria PRDs, define direção estratégica, roadmaps, epics e decisões de negócio. Wrapper `.claude/agents/aiox-pm.md` usa `model: sonnet`, `maxTurns: 60`, `memory: project` e `checklist-runner` (sem web).
- **No mercado (`CONFIRMADO-DOC`):** Reflete o lado estratégico de produto descrito pelo [SVPG / Marty Cagan](https://www.svpg.com/product-vs-feature-teams/): visão, descoberta de clientes e resultados de negócio. O SVPG alerta que separar PM (estratégia) e PO (backlog) costuma enfraquecer produtos.
- **Lacunas, sobreposições e conflitos com `AGENTS.md`:** Sobreposição com `@po` (e parcialmente `@sm` em epics). No `AGENTS.md`, todo roadmap novo no Linear precisa de card pai e sub-issues nativas gerenciadas pelo `@devops`.
- **Recomendação:** Usar `@pm` para estratégia, PRDs e roadmaps multi-story; evitar duplicar o backlog tático do `@po`.

### 7. `@po` (Pax) — Product Owner
- **Definição AIOX (`CONFIRMADO-CÓDIGO`):** Valida rascunhos de stories (`Draft -> Ready`), gerencia coerência do backlog e contexto de epics, e fecha stories concluídas. Wrapper `.claude/agents/aiox-po.md` usa `model: sonnet`, `maxTurns: 60`, `memory: project` e `checklist-runner` (sem web).
- **No mercado (`CONFIRMADO-DOC`):** Corresponde ao Product Owner do [Scrum Guide 2020](https://scrumguides.org/scrum-guide.html): maximizar valor do produto, comunicar o Product Goal e ordenar o Product Backlog.
- **Lacunas, sobreposições e conflitos com `AGENTS.md`:** Sobrescrita em `close-story`: o `@po` marca `Done` após CI verde e `@qa` sem `FAIL` (não QA marcando Done). No Linear, o `@devops` atualiza o estado após o merge e a mudança do dono sempre prevalece.
- **Recomendação:** Manter como gate de prontidão (`Draft -> Ready`) e fechamento de story.

### 8. `@qa` (Quinn) — Arquiteto de Testes / Revisor QA
- **Definição AIOX (`CONFIRMADO-CÓDIGO`):** Revisa todo PR com código, testes ou workflows antes do merge (critérios de aceite, comportamento, casos de borda, qualidade dos testes e risco); faz crítica de spec/plano quando pedido; emite `PASS`, `CONCERNS` ou `FAIL` (`WAIVED` só pelo dono). Wrapper `.claude/agents/aiox-qa.md` usa `model: sonnet`, `maxTurns: 150`, `memory: project`, `opengrep-static-analysis` e `checklist-runner` (sem web).
- **No mercado (`CONFIRMADO-DOC`):** Alinha-se ao [ISTQB CTFL](https://www.istqb.org/) quanto à **independência de teste** (reduz viés cognitivo do autor), teste estático (revisão) e pirâmide de testes.
- **Lacunas, sobreposições e conflitos com `AGENTS.md`:** **Sobrescrita (2026-12-24):** não roda de novo lint, typecheck nem a suíte (o CI do GitHub Actions faz isso). `FAIL` bloqueia merge e volta ao `@dev`; `CONCERNS` vira card no Linear pelo `@devops`. PR só de documentação pula `@qa`.
- **Recomendação:** Manter como revisor independente obrigatório; registrar veredito com SHA revisado em `docs/qa/gates/` e na story (en + pt-BR).

### 9. `@sm` (River) — Scrum Master
- **Definição AIOX (`CONFIRMADO-CÓDIGO`):** Cria e expande stories usando task files reais e templates AIOX; organiza fluxo e planejamento. Wrapper `.claude/agents/aiox-sm.md` usa `model: sonnet`, `maxTurns: 60`, `memory: project` e `checklist-runner` (sem web). Nunca implementa código.
- **No mercado (`CONFIRMADO-DOC`):** Corresponde ao Scrum Master do [Scrum Guide 2020](https://scrumguides.org/scrum-guide.html): estabelecer o Scrum, apoiar autogestão e remover impedimentos.
- **Lacunas, sobreposições e conflitos com `AGENTS.md`:** A nota 19 de `research-index.md` citava `@sm` organizando GitHub Projects v2, hoje substituído pelo Linear (2026-12-23), onde o `@devops` cria/atualiza cards.
- **Recomendação:** Manter focado em redigir/expandir stories bilíngues em `docs/stories/`; delegar Linear ao `@devops`.

### 10. `@ux-design-expert` (Uma) — Designer UX/UI e Arquiteta de Design System
- **Definição AIOX (`CONFIRMADO-CÓDIGO`):** Fluxo completo em 5 fases (persona híbrida Sally + Brad Frost): (1) pesquisa UX e wireframes, (2) auditoria de design system, (3) tokens e setup (DTCG, Tailwind, Shadcn), (4) componentes Atomic Design, (5) QA/acessibilidade. Wrapper `.claude/agents/aiox-ux.md` usa `model: sonnet`, `maxTurns: 60`, `memory: project` e `checklist-runner` (sem web). Comandos: `*research`, `*wireframe`, `*create-front-end-spec`, `*audit`, `*consolidate`, `*shock-report`, `*tokenize`, `*export-dtcg`.
- **No mercado (`CONFIRMADO-DOC`):** Combina práticas de pesquisa UX do [Nielsen Norman Group](https://www.nngroup.com/), [Atomic Design de Brad Frost](https://bradfrost.com/blog/post/atomic-web-design/) e acessibilidade W3C WCAG AA.
- **Lacunas, sobreposições e conflitos com `AGENTS.md`:** `AGENTS.md` exige planejamento/revisão UX e score mínimo **9,0/10** antes de implementar mudanças voltadas à pessoa usuária, distinguindo revisão estática de validação visual/browser/assistiva.
- **Recomendação:** Manter como gate obrigatório pré-UI; sempre registrar o escopo exato junto da nota 0–10.

### 11. `@squad-creator` — Criador e Validador de Squads
- **Definição AIOX (`CONFIRMADO-CÓDIGO`):** Desenha, cria, valida (JSON Schema + padrões AIOX), lista e migra squads AIOX com arquitetura task-first e distribuição em 3 níveis (Local, `aiox-squads`, Synkra API). Sem wrapper autônomo em `.claude/agents/`. Comandos: `*design-squad`, `*create-squad`, `*validate-squad`, `*list-squads`, `*migrate-squad`.
- **No mercado (`SUPOSIÇÃO`):** Próximo de um papel interno de Platform / DevEx Engineer para empacotar e validar times multiagente.
- **Lacunas, sobreposições e conflitos com `AGENTS.md`:** Não é usado na entrega cotidiana deste produto; não dispensa `@devops` nem regras do `AGENTS.md`.
- **Recomendação:** Manter dormente; acionar apenas se o proprietário decidir empacotar/migrar squads reutilizáveis.

### 12. Agentes Leves Somente-Leitura (Haiku, apenas em `.claude/agents/`)
Existem apenas em `.claude/agents/` (`model: haiku`, `permissionMode: plan`, `omitClaudeMd: true`, sem escrita nem web) e são despachados **somente pelo Orion**:
- **`aiox-audit` (`maxTurns: 40`):** Triagem somente-leitura de diff pré-PR (`file:line`, severidade, recomendação). Nunca corrige, commita nem emite `PASS`/`FAIL`/nota.
- **`aiox-grep` (`maxTurns: 20`):** Encontra definições, call sites, imports, chaves de catálogo e arquivos a tocar (incluindo testes de contrato e docs en/pt-BR).
- **`aiox-search` (`maxTurns: 25`):** Mapeia pastas, módulos, entry points e dependências com evidência `file:line`.

---

## Inventário de Skills do Projeto (`.claude/skills/`)

| Skill | Usuário / Agente Principal | Finalidade | Sobrescrita / Notas do Projeto |
|---|---|---|---|
| `AIOX` (dir: `agents/`) | Framework / Todos | Contém definições de agentes AIOX referenciadas pelas skills | Sem `SKILL.md`; contêiner de diretório |
| `aiox-commit` | `@devops` apenas | Cria commit convencional local com pathspec explícito; nunca faz push | Protegida pela guarda de autoridade Git |
| `apply-qa-fixes` | `@dev` | Corrige achados do `@qa` (`FAIL`) ou do CI e devolve para nova revisão | Nunca autoaprova nem fecha |
| `architect-first` | `@architect` | Design/documentação antes do código, baixo acoplamento, rede de testes | Filosofia arquitetural central |
| `checklist-runner` | `@data-engineer`, `@dev`, `@devops`, `@pm`, `@po`, `@qa`, `@sm`, `@ux-design-expert` | Motor genérico de execução de checklists `.md` (YOLO ou interativo) | Utilitário compartilhado |
| `close-story` | `@po` | Fecha bookkeeping de story concluída | Sobrescrita: CI verde + `@qa` sem `FAIL`; `@po` marca `Done` |
| `develop-story` | `@dev` | Implementa story (`Ready -> InProgress -> ready for review`) | Arquivo de task é fonte de verdade |
| `full-sdc` | `@aiox-master` (Orion) | Ciclo completo de story: validate -> develop -> review -> close | Sobrescrita: `@devops` abre PR, CI roda, `@qa` revisa; só-docs pula review |
| `mcp-builder` | `@dev` / `@architect` | Guia para criar servidores MCP (Python FastMCP / Node TS SDK) | Utilitário geral |
| `opengrep-static-analysis` | `@dev`, `@qa`, `@devops` | Executa `npm run review:static` e reporta saída e achados | Saída diferente de zero bloqueia o gate |
| `review-story` | `@qa` | Revisão de PR e veredito (`PASS`/`CONCERNS`/`FAIL`/`WAIVED`) | Sobrescrita: não repete CI; `FAIL` volta ao `@dev` |
| `skill-creator` | `@aiox-master` / `@squad-creator` | Guia para criar/atualizar skills Claude/AIOX | Meta-ferramenta |
| `synapse` | `@devops` (`synapse:manager`) / Orion | Documentação e domínios do motor de contexto SYNAPSE (8 camadas) | Injeção de regras de contexto |
| `tech-search` | `@analyst` | Pipeline de pesquisa profunda (`WebSearch` + `WebFetch` + Haiku) | Salva em `docs/research/{YYYY-MM-DD}-{slug}/` |
| `validate-story-draft` | `@po` | Valida rascunho de story (`Draft -> Ready` em GO) | Arquivo de task é fonte de verdade |
| `wave-execute` | `@aiox-master` (Orion) | Executa onda de stories em paralelo via DAG e lotes de posse de arquivo | Entrega merge ao `@devops` |

---

## Fontes e Evidências

| Fonte | Tipo | Data | O que prova | Confiança |
|---|---|---|---|---|
| `.aiox-core/development/agents/*.md` | Código do repo | 2026-12-26 | Personas AIOX, comandos, princípios e bloqueios | `CONFIRMADO-CÓDIGO` |
| `.claude/agents/*.md` | Código do repo | 2026-12-26 | Wrappers autônomos, modelos, `maxTurns`, ferramentas e skills | `CONFIRMADO-CÓDIGO` |
| `.claude/skills/*/SKILL.md` | Código do repo | 2026-12-26 | Donos das skills, finalidades e sobrescritas | `CONFIRMADO-CÓDIGO` |
| `AGENTS.md` | Regras do repo | 2026-12-26 | Autoridades do projeto, Linear, CI/`@qa`, UX >= 9,0, banco | `CONFIRMADO-CÓDIGO` |
| [Scrum Guide 2020](https://scrumguides.org/scrum-guide.html) | Especificação oficial | 2026-12-26 | Responsabilidades de PO, SM e Developers | `CONFIRMADO-DOC` |
| [SVPG — Product Manager vs Product Owner](https://www.svpg.com/product-vs-feature-teams/) | Autoridade de mercado | 2026-12-26 | Diferença PM vs PO e alerta de antipadrão | `CONFIRMADO-DOC` |
| [IIBA BABOK® Guide v3](https://www.iiba.org/career-resources/a-business-analysis-professionals-foundation-for-success/babok/) | Norma oficial | 2026-12-26 | Papel de Business Analyst e BACCM™ | `CONFIRMADO-DOC` |
| [ISO/IEC/IEEE 42010](https://www.iso-architecture.org/42010/) | Norma oficial | 2026-12-26 | Pontos de vista, visões e ADRs de arquitetura | `CONFIRMADO-DOC` |
| [DAMA-DMBOK v2](https://www.dama.org/cpages/body-of-knowledge) | Norma oficial | 2026-12-26 | Áreas de conhecimento do Data Engineer | `CONFIRMADO-DOC` |
| [ISTQB CTFL](https://www.istqb.org/) | Norma oficial | 2026-12-26 | Independência de teste, revisão estática e pirâmide | `CONFIRMADO-DOC` |
| [Nielsen Norman Group](https://www.nngroup.com/) & [Atomic Design](https://bradfrost.com/blog/post/atomic-web-design/) | Autoridade de mercado | 2026-12-26 | Pesquisa UX e hierarquia Atomic Design | `CONFIRMADO-DOC` |

## Não encontrado / Não verificado

- A nota completa de `@devops` é citada pelo pedido como já concluída em outro lugar, mas não apareceu em `docs/research-index.md` na checagem do `research:stale`.
- A execução em runtime de `@squad-creator` e de algumas skills opcionais (`mcp-builder`, `wave-execute`) não foi testada neste checkout.

## Ponto de parada

Concluído para pesquisa documental dos 11 agentes AIOX restantes, 3 agentes Haiku somente-leitura e 16 entradas de `.claude/skills/`. Próximo passo opcional para o proprietário: decidir se mantém `@pm` e `@po` separados ou consolida papéis de produto, e se mantém ou aposenta `@squad-creator`.
