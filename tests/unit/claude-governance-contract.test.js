import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const agentFiles = readdirSync(new URL('.claude/agents/', root)).filter((name) => name.endsWith('.md'));
const frontmatter = (text) => text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
const field = (block, key) => block.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1]?.trim() ?? '';

describe('.claude agents contract', () => {
  it('has only the eleven AIOX agents', () => {
    expect(agentFiles.sort()).toEqual([
      'aiox-analyst.md', 'aiox-architect.md', 'aiox-data-engineer.md', 'aiox-dev.md', 'aiox-devops.md',
      'aiox-pm.md', 'aiox-po.md', 'aiox-qa.md', 'aiox-sm.md', 'aiox-squad-creator.md', 'aiox-ux.md',
    ]);
  });

  it('pins every agent to sonnet', () => {
    for (const name of agentFiles) {
      expect(field(frontmatter(read(`.claude/agents/${name}`)), 'model'), name).toBe('sonnet');
    }
  });

  it('never declares fable or opus in an agent frontmatter', () => {
    for (const name of agentFiles) {
      expect(frontmatter(read(`.claude/agents/${name}`)), name).not.toMatch(/\b(fable|opus)\b/i);
    }
  });

  it('wires no agent to the Git guard (off, owner 2026-12-23) nor to the framework copy', () => {
    for (const name of agentFiles) {
      const text = read(`.claude/agents/${name}`);
      expect(text, name).not.toContain('git-authority-guard');
      expect(text, name).not.toContain('enforce-git-push-authority');
      expect(text, name).not.toContain('the lead handles git');
    }
  });

  it('keeps foreign Git rules out of the devops agent', () => {
    const devops = read('.claude/agents/aiox-devops.md');
    expect(devops).not.toMatch(/Alan|Vercel|push -f\b|branches other than main|NEVER pull before push/);
    expect(devops).toContain('git commit -- <paths>');
    expect(devops).toContain('NEVER force push to any branch');
  });

  it('tells every non-devops AIOX agent not to run Git writes', () => {
    for (const name of agentFiles.filter((file) => file !== 'aiox-devops.md')) {
      expect(read(`.claude/agents/${name}`), name).toContain('exclusive to `@devops` (AGENTS.md');
    }
  });
});

describe('.claude settings and hooks contract', () => {
  const settings = JSON.parse(read('.claude/settings.json'));

  it('keeps the Git guard off in the project settings, with the script kept (owner, 2026-12-23)', () => {
    expect(JSON.stringify(settings)).not.toContain('git-authority-guard');
    expect(existsSync(new URL('../../.claude/hooks/git-authority-guard.cjs', import.meta.url))).toBe(true);
    expect(read('AGENTS.md')).toContain('Guarda-corpo versionado: desligado');
    expect(read('AGENTS.md')).toContain('Cada agente no seu papel');
  });

  it('denies destructive Git commands and secret reads for everyone', () => {
    for (const rule of ['Bash(git push --force:*)', 'Bash(git push -f:*)', 'Bash(git reset --hard:*)', 'Bash(gh repo delete:*)', 'Read(./.env)', 'Read(./runtime-secrets/**)']) {
      expect(settings.permissions.deny).toContain(rule);
    }
    expect(settings.permissions.allow).toBeUndefined();
  });

  it('keeps the local settings file and worktrees out of version control', () => {
    const ignore = read('.gitignore');
    for (const entry of ['.claude/settings.local.json', '.claude/worktrees/', '.aiox/active-agent']) {
      expect(ignore).toContain(entry);
    }
  });

  it('keeps governance files free of session URLs and personal paths', () => {
    const files = [
      '.claude/settings.json',
      '.claude/hooks/git-authority-guard.cjs',
      '.claude/hooks/no-prompt-bash-guard.cjs',
      '.claude/hooks/lib/shell-words.cjs',
      '.claude/hooks/README.md',
      ...agentFiles.map((name) => `.claude/agents/${name}`),
      '.claude/skills/develop-story/SKILL.md',
      '.claude/skills/aiox-commit/SKILL.md',
    ];
    for (const file of files) {
      expect(read(file), file).not.toMatch(/claude\.ai\/(code|chat|share)|session_[0-9A-Za-z]{6,}|\/home\/|\/Users\/|C:\\Users|Alan\b/);
    }
  });
});

// Deny rule matching as documented in https://code.claude.com/docs/en/permissions:
// `*` matches any text (spaces included) anywhere, `:*` is a trailing ` *`, and a
// trailing ` *` that is the only wildcard also matches the bare command.
const denyMatcher = (rule) => {
  let pattern = rule.slice('Bash('.length, -1).replace(/:\*$/, ' *');
  const optionalTail = pattern.endsWith(' *') && pattern.indexOf('*') === pattern.length - 1;
  if (optionalTail) pattern = pattern.slice(0, -2);
  const body = pattern.split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\S]*');
  return new RegExp(`^${body}${optionalTail ? '(?: [\\s\\S]*)?' : ''}$`);
};

describe('.claude destructive Git deny rules', () => {
  const { deny } = JSON.parse(read('.claude/settings.json')).permissions;
  const matchers = deny.filter((rule) => rule.startsWith('Bash(')).map(denyMatcher);
  const denied = (command) => matchers.some((matcher) => matcher.test(command));

  it.each([
    'git push --force', 'git push --force origin x', 'git push origin x --force', 'git push origin --force x',
    'git push -f', 'git push origin x -f', 'git push -f origin x', 'git push -fu origin x', 'git push -uf origin x',
    'git push origin x -uf', 'git push --force-with-lease', 'git push --force-with-lease=x:abc origin x',
    'git push origin x --force-with-lease', 'git push origin x --force-with-lease=x:abc', 'git push origin x --force-if-includes',
    'git push --mirror', 'git push backup --mirror', 'git push origin +main', 'git push origin x --no-verify',
    'git push --no-verify origin x', 'git reset --hard', 'git reset --hard HEAD~1', 'git reset -q --hard',
    'git reset HEAD~1 --hard', 'git clean -f', 'git clean -fd', 'git clean -ffdx', 'git clean -df', 'git clean -xdf',
    'git clean -dXf', 'git clean -d -f', 'git clean -x --force', 'git clean --force', 'git commit --no-verify -m x',
    'git commit -m x --no-verify', 'git commit -n -m x', 'git commit -nm x', 'git merge --no-verify main',
    'git merge main --no-verify', 'git rebase main --no-verify', 'git am --no-verify x.patch',
  ])('denies %s', (command) => {
    expect(denied(command)).toBe(true);
  });

  it.each([
    'git push', 'git push origin x', 'git push -u origin my-feature', 'git push origin fix-f', 'git push --follow-tags',
    'git push -n origin x', 'git reset HEAD file', 'git reset --soft HEAD~1',
    'git clean -n', 'git clean -nd docs/-reference', 'git commit -m "fix: x"', 'git commit --amend --no-edit',
    'git merge -n main', 'git fetch --force', 'git checkout -f main', 'gh pr checks 12 --watch', 'gh run watch 1',
    'rm -f x.txt', 'docker rm -f x', 'tail -f x.log', 'npm ci --force',
  ])('allows %s', (command) => {
    expect(denied(command)).toBe(false);
  });
});

describe('.claude secret-reading deny rules', () => {
  const { deny } = JSON.parse(read('.claude/settings.json')).permissions;
  const matchers = deny.filter((rule) => rule.startsWith('Bash(')).map(denyMatcher);
  const denied = (command) => matchers.some((matcher) => matcher.test(command));

  // Only the command text is matched here: no file is opened.
  it.each([
    'cat .env', 'cat ./.env', 'cat apps/api/.env', 'cat .env.local', 'cat .env.product.local', 'cat .env .env.example',
    'less .env', 'more .env', 'head -n 5 .env', 'tail -f .env.local', 'xxd certs/a.pem', 'strings x.key', 'base64 .env',
    'cat runtime-secrets/db', 'cat ./runtime-secrets/db', 'cat certs/server.pem', 'cat a.key b',
    'grep TOKEN .env', 'grep -n X apps/.env.local', 'rg X .env.product.local', 'grep -r x runtime-secrets',
    'grep x ./runtime-secrets/db', 'grep BEGIN certs/server.pem', 'sed -n 1p .env', 'awk 1 .env', 'awk 1 ./x.key',
    'cp .env backup.txt', 'cp -n .env.local x', 'cp apps/.env x', 'cp server.pem x', 'cp -r runtime-secrets/ x',
    'git show HEAD:.env', 'git show HEAD:apps/.env.local', 'git show main -- .env', 'git diff --no-index /dev/null .env',
  ])('denies %s', (command) => {
    expect(denied(command)).toBe(true);
  });

  it.each([
    'cat .env.example', 'cat .env.product.example', 'head -n 3 ./.env.example', 'grep TOKEN .env.example',
    'grep -rn process.env apps', 'grep -n x .gitignore .env.example', 'grep item.key apps/a.js', 'rg process.env.PORT',
    'sed -n 1p apps/infra/src/bootstrap-secret.mjs', 'awk 1 .env.product.example', 'cp .env.example .env',
    'cp -n .env.product.example .env.product.local', 'git show HEAD:.env.example', 'git diff main -- .env.example',
    'cat tests/unit/bootstrap-secret.test.js', 'cat docs/keys.md',
  ])('allows %s', (command) => {
    expect(denied(command)).toBe(false);
  });
});

describe('project rules contract', () => {
  it('states the model rule, the roles and the guard state in AGENTS.md', () => {
    const agents = read('AGENTS.md');
    for (const phrase of ['Validação pelo CI', 'Fable está proibido', 'agent-models.yaml', 'sem escolher outro', 'Próxima verificação']) {
      expect(agents).toContain(phrase);
    }
  });

  // The owner edits this file by hand: check its shape, not which model was chosen.
  it('keeps agent-models.yaml valid', () => {
    const { etapas } = load(read('docs/process/agent-models.yaml'));
    const platforms = ['claude', 'codex', 'antigravity', 'grok'];
    const checkTarget = (target, label) => {
      expect(platforms, label).toContain(target.plataforma);
      expect(target.modelo, label).toEqual(expect.any(String));
      expect(target.modelo, label).not.toMatch(/fable/i);
      expect(target.effort === null || typeof target.effort === 'string', label).toBe(true);
    };
    for (const stage of etapas) {
      expect(existsSync(new URL(`.aiox-core/development/agents/${stage.papel}.md`, root)), stage.etapa).toBe(true);
      checkTarget(stage, stage.etapa);
      expect(stage, stage.etapa).toHaveProperty('reserva');
      for (const key of ['reserva', 'complexo', 'segunda_pesquisa', 'segunda_opiniao']) {
        if (stage[key]) checkTarget(stage[key], `${stage.etapa}.${key}`);
      }
    }
    expect(new Set(etapas.map((stage) => stage.etapa)).size).toBe(etapas.length);
    expect([...new Set(etapas.map((stage) => stage.papel))].sort()).toEqual([
      'aiox-master', 'analyst', 'architect', 'data-engineer', 'dev', 'devops',
      'pm', 'po', 'qa', 'sm', 'squad-creator', 'ux-design-expert',
    ]);
  });

  it('keeps AGENTS.md short and CLAUDE.md a thin import', () => {
    const agents = read('AGENTS.md');
    expect(Buffer.byteLength(agents)).toBeLessThanOrEqual(12 * 1024);
    expect(agents.trimEnd().split('\n').length).toBeLessThanOrEqual(145);
    const claude = read('CLAUDE.md');
    expect(claude).toMatch(/^@AGENTS\.md$/m);
    expect(claude.trimEnd().split('\n').length).toBeLessThanOrEqual(20);
    expect(claude).toContain('AskUserQuestion');
    expect(read('.claude/CLAUDE.md').trimEnd().split('\n').length).toBeLessThanOrEqual(15);
  });

  it('links every process document in both languages', () => {
    const agents = read('AGENTS.md');
    for (const name of ['review-and-merge', 'releases-and-changelogs', 'agent-operations', 'engineering', 'linear-tracking', 'squads']) {
      expect(agents).toContain(`(docs/process/${name}.md)`);
      expect(read(`docs/process/${name}.md`)).toContain(`(../pt-BR/process/${name}.md)`);
      expect(read(`docs/pt-BR/process/${name}.md`)).toContain(`(../../process/${name}.md)`);
    }
  });

  it('keeps the owner rules of 2026-12-24', () => {
    const agents = read('AGENTS.md');
    for (const phrase of ['nota 0-10', 'mínimo 8,0 para o merge', 'URL de sessão do Claude', 'sem contas pessoais nem lives', 'declara que não foi o Codex', 'só ao disparar ou acompanhar agentes']) {
      expect(agents).toContain(phrase);
    }
    expect(read('.claude/agents/aiox-qa.md')).toContain('score from 0 to 10; merge needs 8.0 or more');
    expect(read('.claude/agents/aiox-devops.md')).toContain('a score of 8.0 or more');
  });

  it('leaves no lane, advisor or removed-agent mention in the active rules', () => {
    const files = [
      'AGENTS.md', 'CLAUDE.md', '.claude/CLAUDE.md', '.claude/hooks/README.md', '.claude/skills/tech-search/SKILL.md',
      ...agentFiles.map((name) => `.claude/agents/${name}`),
      ...readdirSync(new URL('.claude/rules/', root)).map((name) => `.claude/rules/${name}`),
      ...['review-and-merge', 'releases-and-changelogs', 'agent-operations', 'engineering', 'squads'].flatMap((name) => [`docs/process/${name}.md`, `docs/pt-BR/process/${name}.md`]),
    ];
    for (const file of files) {
      expect(read(file), file).not.toMatch(/\badvisor\b|haiku|aiox-(search|grep|audit)|read-only-bash|execução por faixas|agentes? de leitura/i);
    }
  });

  it('keeps the seven rule files that aiox doctor requires, and no other', () => {
    expect(readdirSync(new URL('.claude/rules/', root)).sort()).toEqual([
      'agent-authority.md', 'agent-memory-imports.md', 'ids-principles.md', 'mcp-usage.md',
      'opengrep-static-analysis.md', 'story-lifecycle.md', 'workflow-execution.md',
    ]);
  });

  it('keeps the owner rules of 2026-12-26', () => {
    const agents = read('AGENTS.md');
    for (const phrase of ['autorização do proprietário repassada pelo orquestrador', 'regras, governança, workflows e permissões', 'quem autorizou, como desfazer', 'o orquestrador escolhe e diz qual', '**Correção**', '**Funcionalidade**', '**Crítico**', 'qa>=9 com Grok de segunda opinião', 'só decisão grande de rumo do produto', '`@squad-creator`']) {
      expect(agents).toContain(phrase);
    }
    const devops = read('.claude/agents/aiox-devops.md');
    for (const phrase of ['accept it, do not refuse', 'governance, workflows and permissions', 'how to undo', 'never `--force` or `--no-verify`', "Deleting data or branches needs the owner's direct OK"]) {
      expect(devops).toContain(phrase);
    }
    expect(read('.claude/rules/agent-authority.md')).toMatch(/epics, PRD, spec \| `@po`/);
    const review = load(read('docs/process/agent-models.yaml')).etapas.find((stage) => stage.etapa === 'revisao');
    expect(review.segunda_opiniao?.plataforma).toBe('grok');
  });

  it('requires a verifiable record before a relayed authorization on a sensitive PR', () => {
    expect(read('AGENTS.md')).toContain('**sem registro que confira, não mescla**');
    const devops = read('.claude/agents/aiox-devops.md');
    for (const phrase of ['docs/human_decisions/done/relayed-authorizations.md', 'identical to the one the orchestrator relayed', 'the PR body quotes that entry', 'inside the scope', 'No record, no merge']) {
      expect(devops).toContain(phrase);
    }
    expect(read('docs/process/review-and-merge.md')).toContain('does not authenticate who typed it');
    expect(read('docs/pt-BR/process/review-and-merge.md')).toContain('não autentica quem a digitou');
    expect(read('docs/human_decisions/done/relayed-authorizations.md')).toContain("| Date | PR | Owner's sentence (verbatim) | Exact scope |");
    expect(read('docs/decisoes_humanas/concluidas/autorizacoes-repassadas.md')).toContain('| Data | PR | Frase do proprietário (literal) | Escopo exato |');
  });

  it('exempts only the bookkeeping files from the scope check', () => {
    const exempt = [
      'docs/human_decisions/done/relayed-authorizations.md', 'docs/decisoes_humanas/concluidas/autorizacoes-repassadas.md',
      'CHANGELOG*.md', 'docs/pt-BR/CHANGELOG*.md', 'docs/qa/gates/**',
    ];
    const list = exempt.map((path) => `\`${path}\``).join(', ');
    for (const file of ['.claude/agents/aiox-devops.md', 'docs/process/review-and-merge.md', 'docs/pt-BR/process/review-and-merge.md']) {
      expect(read(file), file).toContain(list);
    }
    expect(read('.claude/agents/aiox-devops.md')).toContain('no other file is exempt');
    expect(read('docs/process/review-and-merge.md')).toContain('No other file is exempt.');
    expect(read('docs/pt-BR/process/review-and-merge.md')).toContain('Nenhum outro arquivo é isento.');
  });

  it('routes @po only to existing tasks and tells every new agent to use simple Bash', () => {
    const rows = read('.claude/agents/aiox-po.md').match(/^\| `[^|]+\| `[\w-]+\.md` \|/gm) ?? [];
    expect(rows.length).toBeGreaterThan(10);
    for (const row of rows) {
      const task = row.match(/`([\w-]+\.md)` \|$/)[1];
      expect(existsSync(new URL(`.aiox-core/development/tasks/${task}`, root)), task).toBe(true);
    }
    expect(read('.claude/agents/aiox-squad-creator.md')).toContain('## Comandos de Bash');
  });

  it('keeps the issue comment rule', () => {
    const agents = read('AGENTS.md');
    expect(agents).toContain('comentários só são publicados se forem necessários');
    expect(agents).toContain('casos raros');
  });

  it('keeps agent memory versioned and only the orchestrator memory private', () => {
    const agents = read('AGENTS.md');
    expect(agents).toContain('repositório privado de memória');
    expect(agents).not.toMatch(/reposit[óo]rio do projeto é público e não recebe a mem[óo]ria/i);
  });

  it('keeps the commit override in the generated skills', () => {
    expect(read('.claude/skills/develop-story/SKILL.md')).not.toContain('Local commits only');
    expect(read('.claude/skills/aiox-commit/SKILL.md')).toContain('only `@devops`');
  });

  it('keeps the framework config aligned with the model policy and manual worktrees', () => {
    const config = read('.aiox-core/core-config.yaml');
    expect(config).toContain('active: claude-sonnet-5-6');
    for (const model of ['claude-opus-5-6', 'claude-sonnet-5-6']) {
      expect(config).toMatch(new RegExp(`${model}:\\s+contextWindow: 1000000\\b`));
    }
    expect(config).toContain('autoCreate: manual');
    expect(config).not.toMatch(/claude-(sonnet|opus|haiku)-4/);
    expect(config).not.toMatch(/fable|haiku/i);
  });
});

describe('@qa review contract (owner, 2026-12-24)', () => {
  it('requires the @qa verdict for code PRs in the active rules, without rerunning CI', () => {
    const agents = read('AGENTS.md');
    for (const phrase of ['revisa todo PR com código, testes ou workflows antes do merge', 'PR só de documentação entra com CI verde', 'não roda de novo', '`FAIL` bloqueia o merge e volta ao `@dev`', 'vira card', 'veredito do `@qa` que não seja `FAIL`']) {
      expect(agents).toContain(phrase);
    }
    expect(read('.claude/agents/aiox-qa.md')).toContain('Do not rerun lint, typecheck or the test suite');
    expect(read('.claude/agents/aiox-devops.md')).toContain('a `@qa` verdict other than FAIL');
  });

  it('leaves no active rule saying there is no @qa gate', () => {
    const files = [
      'AGENTS.md', 'CLAUDE.md', '.claude/CLAUDE.md',
      ...agentFiles.map((name) => `.claude/agents/${name}`),
      ...['story-lifecycle', 'workflow-execution', 'ids-principles'].map((name) => `.claude/rules/${name}.md`),
      ...['aiox-commit', 'review-story', 'close-story', 'full-sdc', 'apply-qa-fixes'].map((name) => `.claude/skills/${name}/SKILL.md`),
      'docs/DEVELOPMENT.md', 'docs/pt-BR/DESENVOLVIMENTO.md', 'docs/current-state.md', 'docs/pt-BR/current-state.md',
      ...['', 'pt-BR/'].flatMap((lang) => [
        'project-completion-roadmap', 'audits/documentation-consistency',
        ...['10', '18', '19', '21'].map((id) => `stories/OPS-${id}/story`),
      ].map((name) => `docs/${lang}${name}.md`)),
    ];
    for (const file of files) {
      // Dated changelog rows are history, not active rules.
      const text = read(file).replace(/^\| 20\d\d-.*$/gm, '').replace(/a regra "sem gate do `@qa`" foi um erro de registro/g, '');
      expect(text, file).not.toMatch(/sem gate do `@qa`|não há gate do `@qa`|no `@qa` (gate|verdict)|there is no `@qa`|DOES NOT APPLY|`@qa` não valida|`@qa`( planning)? gate no longer applies|gate do `@qa` não se aplica|gate de planejamento do `@qa` não se aplica|CI (replaces the|substitui o gate do) `@qa`|`@qa`\)? (does not apply|não se aplica)|gate (no longer applies|não se aplica mais) \(2026/i);
    }
  });
});

describe('governance hardening contract (audit F7-F15)', () => {
  it('keeps the owner handle, the private memory repository name and personal paths out of the rules files', () => {
    for (const file of ['AGENTS.md', 'CLAUDE.md', '.claude/CLAUDE.md', '.claude/hooks/README.md']) {
      expect(read(file), file).not.toMatch(/gustavo8000br|(?<![./\w-])agent-memory(?![\w/*-])|\/home\/|\/Users\/|C:\\Users/);
    }
    const docsDir = new URL('docs/', root);
    const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const child = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir);
      return entry.isDirectory() ? walk(child) : [child];
    });
    for (const file of walk(docsDir).filter((url) => /\.(md|json|ya?ml)$/.test(url.pathname))) {
      expect(readFileSync(file, 'utf8'), file.pathname).not.toMatch(/gustavo8000br\/agent-memory/);
    }
    expect(read('AGENTS.md')).toContain('repositório privado de memória');
  });

  it('keeps bypassPermissions on the eleven agents with a written justification and the pending V-HOOK', () => {
    for (const name of agentFiles) {
      const mode = field(frontmatter(read(`.claude/agents/${name}`)), 'permissionMode');
      expect(mode, name).toBe('bypassPermissions');
    }
    const agents = read('docs/pt-BR/process/agent-operations.md');
    expect(agents).toMatch(/permissionMode: bypassPermissions/);
    expect(agents).toMatch(/V-HOOK/);
    for (const file of ['docs/research/2026-11-14-multimodel-governance/README.md', 'docs/pt-BR/research/2026-11-14-multimodel-governance/README.md']) {
      const note = read(file);
      expect(note, file).toContain('bypassPermissions');
      // A list item ties the pending V-HOOK-1 check to bypassPermissions (wording-independent).
      const pending = note.split('\n').filter((line) => /^- /.test(line) && line.includes('V-HOOK-1') && line.includes('bypassPermissions'));
      expect(pending.length, file).toBeGreaterThan(0);
    }
  });

  it('describes the real hook state in the hooks README', () => {
    const readme = read('.claude/hooks/README.md');
    for (const token of ['git-authority-guard.cjs', 'settings.local.json', 'enforce-git-push-authority.cjs', 'V-HOOK', 'frameworkProtection', 'AIOX_ACTIVE_AGENT=devops']) {
      expect(readme, token).toContain(token);
    }
    expect(readme).not.toMatch(/read-protection\.py|sql-governance\.py|mind-clone-governance\.py/);
    const settings = JSON.parse(read('.claude/settings.json'));
    // The only project hook is the no-prompt guard (owner, 2026-12-26).
    expect(Object.keys(settings.hooks)).toEqual(['PreToolUse', 'PermissionRequest']);
    for (const entries of Object.values(settings.hooks)) {
      expect(entries).toEqual([{ matcher: 'Bash', hooks: [{ type: 'command', command: 'node "$CLAUDE_PROJECT_DIR/.claude/hooks/no-prompt-bash-guard.cjs"' }] }]);
    }
    expect(readme).toContain('no-prompt-bash-guard.cjs');
    // The old owner hook is documented but must not be wired in the project settings.
    expect(JSON.stringify(settings)).not.toContain('enforce-git-push-authority');
    expect(readme).toContain('Guarda-corpo desligado');
  });

  it('records the precedence of AGENTS.md and the frameworkProtection divergence in .claude/CLAUDE.md', () => {
    const text = read('.claude/CLAUDE.md');
    expect(text).toContain('`AGENTS.md`');
    expect(text).toMatch(/@devops/);
    expect(text).toContain('CI do GitHub Actions');
    expect(read('.aiox-core/core-config.yaml')).toMatch(/frameworkProtection:\s*false/);
    expect(text).toMatch(/frameworkProtection.{0,40}false/s);
    // Framework text that contradicts the project rules was rewritten (audit F11, F13).
    expect(text).not.toMatch(/Use for PR creation: `gh pr create`/);
    expect(text).not.toMatch(/^- Run all tests before marking tasks complete/m);
    expect(text).not.toMatch(/default:\s*true/);
  });

  it('keeps the English and Portuguese research notes structurally equal', () => {
    const en = read('docs/research/2026-11-14-multimodel-governance/README.md');
    const pt = read('docs/pt-BR/research/2026-11-14-multimodel-governance/README.md');
    const lines = (text, test) => text.split('\n').filter(test);
    expect(lines(pt, (l) => l.startsWith('|')).length).toBe(lines(en, (l) => l.startsWith('|')).length);
    expect(lines(pt, (l) => /^#{1,6} /.test(l)).length).toBe(lines(en, (l) => /^#{1,6} /.test(l)).length);
    expect(lines(pt, (l) => /^- /.test(l)).length).toBe(lines(en, (l) => /^- /.test(l)).length);
    const firstColumn = (text) => lines(text, (l) => /^\| \d+ \|/.test(l)).map((l) => l.split('|')[1].trim());
    expect(firstColumn(pt)).toEqual(firstColumn(en));
    const classColumn = (text) => lines(text, (l) => /^\| \d+ \|/.test(l)).map((l) => l.split('|').slice(-2)[0].trim());
    expect(classColumn(pt)).toEqual(classColumn(en));
    const ids = (text) => [...new Set(text.match(/V-[A-Z]+(-\d+)?/g) ?? [])].sort();
    expect(ids(pt)).toEqual(ids(en));
    expect(en).toContain('(../../pt-BR/research/2026-11-14-multimodel-governance/README.md)');
    expect(pt).toContain('(../../../research/2026-11-14-multimodel-governance/README.md)');
  });
});

describe('@qa minimum score contract (HD-04.5)', () => {
  it.each([
    ['AGENTS.md', 'mínimo 8,0 para o merge'],
    ['AGENTS.md', 'nota >= 8,0'],
    ['docs/process/review-and-merge.md', 'Merge needs a score of 8.0 or more'],
    ['docs/pt-BR/process/review-and-merge.md', 'O merge exige nota 8,0 ou mais'],
    ['.claude/agents/aiox-qa.md', 'merge needs 8.0 or more'],
    ['.claude/rules/story-lifecycle.md', 'score 8.0 or more'],
    ['.claude/skills/review-story/SKILL.md', 'merge needs 8.0 or more'],
    ['docs/process/rules-rewrite-plan.md', 'merge needs 8.0 or more'],
    ['docs/pt-BR/process/rules-rewrite-plan.md', 'o merge exige 8,0 ou mais'],
  ])('%s states the minimum: %s', (file, phrase) => {
    expect(read(file)).toContain(phrase);
  });
});
