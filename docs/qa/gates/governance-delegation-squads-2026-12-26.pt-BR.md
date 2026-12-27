# Gate de QA — autorização repassada e squads

- Revisão: diff não commitado da worktree, 2026-12-26
- Escopo: autorização do proprietário repassada ao `@devops`, redistribuição do papel de produto ao `@po`, instalação do `@squad-creator` e squads Correção, Funcionalidade e Crítico
- Veredito: **PASS**
- Nota: **9,2/10**
- CI: QA não executou novamente; a elegibilidade para merge depende do resultado do CI do projeto

## Achados

- As regras revisadas preservam CI verde, veredito de QA diferente de FAIL e nota aplicável, evidência visual para mudanças visíveis e as proibições de `--force` e `--no-verify`. Apagar dados ou branches ainda exige OK direto do proprietário; PRs de terceiros, tags, releases, bumps de rc, segredos e escrita fora do projeto continuam sob controle do proprietário.
- Os limites de papel estão claros: `@po` cuida dos artefatos de produto rotineiros, `@pm` trata de decisões grandes de rumo e `@squad-creator` cuida de criação/validação de squads. As duas versões definem os três squads e as exigências do squad Crítico.
- Achado atualizado: a frase do proprietário, PR exato, escopo, identidade de quem repassou e caminho para desfazer agora têm registro próprio bilíngue, e a lista de merge exige conferir o registro, o corpo do PR e o diff. Isso deixa a declaração datada e auditável, ao mesmo tempo que afirma corretamente que não autentica o autor de forma independente. A entrada deste PR aguarda intencionalmente o número e precisa ser preenchida no head do PR antes do merge.
- A segunda opinião obrigatória (somente Claude Sonnet; o Grok estava sem cota e não revisou) foi concluída; o `@dev` corrigiu os três achados. As regras corrigidas e a cobertura de regressão foram revisadas no diff não commitado atual, sem achados de QA restantes. O registro de autorização específico do PR e CI verde continuam como pré-requisitos de merge; QA não executou CI novamente.

## Gate de merge

QA PASS 9,2/10 atende ao mínimo do squad Crítico. O merge continua condicionado a CI verde e ao registro de autorização correspondente preenchido no head do PR; qualquer exclusão ainda exige aprovação direta do proprietário. Nenhuma suíte de CI foi executada novamente.
