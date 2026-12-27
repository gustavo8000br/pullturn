# Plano e registro de implementação da renomeação para PullTurn

## Decisão e compatibilidade

O proprietário escolheu **“Trocar tudo”** em 2026-12-24. Este repositório não tem usuários além do proprietário, então a instalação antiga será removida e refeita do zero; não é necessária migração de dados ou autorização legados. A nova URL pública é `https://github.com/gustavo8000br/pullturn`, a ser renomeada junto do merge. A rota e o formato da URL de callback OAuth da Twitch permanecem iguais: `/callback` e `https://localhost:<porta>/callback`.

## Inventário da implementação

- Identidade do produto e pacote: `package.json` e lockfile usam `pullturn`; o pacote é privado, portanto isso só muda a identidade local/do workspace e não publica, transfere ou preserva pacote no registro npm. `.devcontainer`, relatório de ambiente, READMEs e guias ativos usam PullTurn.
- Arquivos e artefatos de instalador: assets de release usam `pullturn-setup.{bat,command,sh}`; a ferramenta de validação Windows é `Validar-PullTurn.ps1`; referências e contratos atuais acompanham esses nomes. Os títulos dos instaladores mantêm “Twitch Queue Bot” nos idiomas suportados.
- Locais de instalação, recursos Compose e imagem: diretórios locais de app/dados, nomes do projeto Compose e volumes, identificadores de banco/serviço, variáveis de ambiente, cookie e chaves de ator agora usam identificadores PullTurn. Defaults da imagem e referências em workflows/testes usam `ghcr.io/gustavo8000br/pullturn`.
- Identificadores persistidos: cookie atual do app, prefixo de derivação de ator e demais nomes armazenados do produto agora usam identificadores PullTurn. Isso é seguro para a instalação limpa do proprietário; não foi implementada migração das chaves antigas.
- Links ativos do repositório, badges do README e links de release apontam para `github.com/gustavo8000br/pullturn`.

## Checklist de renomeação no GitHub (depois do merge e antes da próxima release)

1. Renomear o repositório para `pullturn`; conferir se a branch principal continua `main`, branch padrão, visibilidade, redirecionamentos/transferência e URLs locais/remotas em todas as worktrees ativas.
2. Em **Settings → Secrets and variables → Actions**, inventariar secrets/variables do repositório e ambientes e verificar que cada workflow resolve nomes e valores esperados sem copiar valores secretos para logs ou arquivos. Conferir secrets do Dependabot e Codespaces se habilitados.
3. Em **Settings → Webhooks**, conferir URLs de entrega, eventos ativos e status recente; atualizar destinos externos que ainda usem a URL antiga. Conferir GitHub Apps e callbacks de OAuth se forem específicos do repositório.
4. Em **Rules → Rulesets / Branch protection**, conferir proteções de `main`, checks obrigatórios de CI e QA, atores de bypass e restrições de deploy após a renomeação.
5. Em **Packages → GHCR**, verificar se `ghcr.io/gustavo8000br/pullturn` existe, é público/aceita pull anônimo, tem tags multi-arquitetura e digest esperados e permite publicação pelo workflow. Conferir associação do pacote ao repositório, herança de acesso, retenção e se o caminho GHCR antigo redireciona ou requer alias explícito; não presumir que o redirect do Git cubra pulls da imagem.
6. Conferir execuções de Actions, permissões/assets de release, badges, Pages ou outras integrações, links nas notas de release e automações externas. Executar workflow pós-rename e pull anônimo antes de publicar.

## Entrega e validação

Código e documentação estão preparados nesta worktree sem commit. A renomeação real e a conferência de GitHub Settings, entregas de webhook, rulesets, publicação de release e estado do pacote GHCR só podem ser comprovadas depois do merge/rename por operador autorizado. A validação local comprova contratos e instalação descartável apenas; não comprova essas configurações remotas.

Executar os comandos solicitados de teste, lint, typecheck, `review:static`, localização, versão e port-denylist. Quando possível, compilar a imagem e instalar em projeto Compose isolado com volume descartável; nunca tocar nos recursos ativos do proprietário. Conferir o callback inalterado e as três plataformas de instalador.

## Resultado da validação local

Verificado em 2026-12-24: `npm test` passou (262 arquivos, 3.824 passaram, 12 ignorados); lint, typecheck, revisão estática (0 achados), localização, versão e port-denylist passaram. A imagem `ghcr.io/gustavo8000br/pullturn:dev` foi compilada localmente e um projeto Compose descartável com identificadores PullTurn de serviço/banco/volume ficou saudável em `/health`; os recursos do projeto foram removidos após a conferência. Node local é 24.20.0; o build da imagem usou Node 24.24.0. Configurações remotas GitHub continuam sem validação até a renomeação.

## Exceções históricas (preservadas sem alteração)

Não reescrever registros históricos. As exceções incluem entradas antigas de changelog público e interno; stories, relatórios QA, evidências de aceite e transcrições de teste em `docs/stories/` e `docs/pt-BR/stories/`; registros de projeto arquivados; linhas de roadmap e ledgers de processo que preservam URLs históricas de issues/PRs, registros datados de corpos de issue, decisões do proprietário e snapshots de gates QA; notas de pesquisa e snapshots de fontes; `docs/session-handoff.md` e `docs/pt-BR/session-handoff.md`; tags/assets de releases antigos e comandos/caminhos registrados. Nesses artefatos, nomes antigos descrevem o que era verdade na época. Links ativos da documentação atual foram atualizados. O caminho da worktree/diretório Git não é renomeado nesta tarefa.
