# Gate de QA — autorização repassada e squads

- Revisão: diff não commitado da worktree, 2026-12-26
- Escopo: autorização do proprietário repassada ao `@devops`, redistribuição do papel de produto ao `@po`, instalação do `@squad-creator` e squads Correção, Funcionalidade e Crítico
- Veredito: **CONCERNS**
- Nota: **8,0/10**
- CI: QA não executou novamente; a elegibilidade para merge depende do resultado do CI do projeto

## Achados

- As regras revisadas preservam CI verde, veredito de QA diferente de FAIL e nota aplicável, evidência visual para mudanças visíveis e as proibições de `--force` e `--no-verify`. Apagar dados ou branches ainda exige OK direto do proprietário; PRs de terceiros, tags, releases, bumps de rc, segredos e escrita fora do projeto continuam sob controle do proprietário.
- Os limites de papel estão claros: `@po` cuida dos artefatos de produto rotineiros, `@pm` trata de decisões grandes de rumo e `@squad-creator` cuida de criação/validação de squads. As duas versões definem os três squads e as exigências do squad Crítico.
- Achado atualizado: a frase do proprietário, PR exato, escopo, identidade de quem repassou e caminho para desfazer agora têm registro próprio bilíngue, e a lista de merge exige conferir o registro, o corpo do PR e o diff. Isso deixa a declaração datada e auditável, ao mesmo tempo que afirma corretamente que não autentica o autor de forma independente. A entrada deste PR aguarda intencionalmente o número e precisa ser preenchida no head do PR antes do merge.
- Gate pendente: esta é uma revisão do squad Crítico, portanto ainda falta a segunda opinião obrigatória do Grok. O registro de autorização específico do PR e CI verde também são pré-requisitos de merge; QA não executou CI novamente.

## Gate de merge

Esta revisão não concede autorização de merge. O merge continua condicionado à segunda opinião do Grok, CI verde e registro de autorização correspondente preenchido no head do PR; qualquer exclusão ainda exige aprovação direta do proprietário. Nenhuma suíte de CI foi executada novamente.
