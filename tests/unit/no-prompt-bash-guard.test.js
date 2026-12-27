import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const guard = require('../../.claude/hooks/no-prompt-bash-guard.cjs');

// Cada linha pediu confirmação no Claude Code 2.1.357 em bypassPermissions (reprodução de 2026-12-26).
const flagged = [
  'echo ${(f)HOME}',
  "F=(${(@f)$(printf 'a\\nb')}); echo \"${F[@]}\"",
  'echo ${(@f)$(printf a)}',
  'echo "${(j:,:)path}"',
  'echo "${(@)path}"',
  'echo ${${HOME}:t}',
  'echo ${#${HOME}}',
  'echo ${~$(printf a)}',
  'echo ${^$(printf a)}',
  'echo ${$(printf a)}',
  'echo "${$(printf a):t}"',
  'echo ${"$(printf a)"}',
  'echo ${${(f)HOME}[1]}',
  'echo ${path:#/bin}',
  'echo ${path:|path}',
  'echo ${path:*path}',
  'echo ${HOME::=x}',
  'echo "$(echo ${(f)HOME})"',
  'ls\necho ${(f)HOME}',
  'cat <<EOF\n${(f)HOME}\nEOF',
];

// Rodaram sem confirmação na mesma reprodução, ou são só texto para o shell.
const allowed = [
  'git status --short',
  'F=(a b); echo "${F[@]}"',
  'F=(a b); echo ${#F[@]} ${F[1]} $F[1]',
  'echo "${PIPESTATUS[0]}"',
  'echo "${X:-$(pwd)}" ${:-abc} ${#:-abc}',
  'echo ${HOME:-${PWD:-x}}',
  'echo $(echo $(echo a)) $((1+2)) $(( ${#HOME} + 1 ))',
  'echo ${HOME//o/0} "${HOME%/*}" ${HOME#/} ${HOME##*/}',
  'echo ${HOME:t} ${HOME: -1} ${HOME:0:3} ${X:=y} ${X:?msg} ${X:+y}',
  'echo ${=HOME} $~HOME ${+HOME} ${#HOME} ${$} $$',
  'for f in a b; do echo "$f"; done',
  "grep -n '${(f)x}' file",
  'echo "\\${(f)x}"',
  'echo \\${(f)x}',
  "echo \"$(grep '${(' file)\"",
  'ls # ${(f)HOME}',
  "cat <<'EOF'\n${(f)HOME} it's\nEOF\nls",
  'git commit -F - <<"EOF"\ndocs: ${${x}}\nEOF',
  "echo $'a\\'b ${(f)x}'",
  'diff <(echo a) <(echo a)',
  'echo ${#} ${#*} ${!X}',
];

const run = (input) => spawnSync(process.execPath, [fileURLToPath(new URL('../../.claude/hooks/no-prompt-bash-guard.cjs', import.meta.url))], {
  input: typeof input === 'string' ? input : JSON.stringify(input),
  encoding: 'utf8',
});
const event = (name, command, extra = {}) => ({ hook_event_name: name, tool_name: 'Bash', tool_input: { command }, ...extra });

describe('no-prompt-bash-guard', () => {
  it.each(flagged)('flags %j', (command) => {
    expect(guard.findUnanalyzable(command)).toEqual(expect.any(String));
  });

  it.each(allowed)('allows %j', (command) => {
    expect(guard.findUnanalyzable(command)).toBeNull();
  });

  it('PreToolUse denies with exit 2 and says how to rewrite', () => {
    const result = run(event('PreToolUse', 'echo ${(f)HOME}'));
    expect(result.status).toBe(2);
    expect(result.stderr).toContain('Reescreva');
  });

  it('PreToolUse stays silent on ordinary commands', () => {
    expect(run(event('PreToolUse', 'git status'))).toMatchObject({ status: 0, stdout: '', stderr: '' });
  });

  it('PermissionRequest answers any Bash prompt with deny in bypassPermissions', () => {
    const result = run(event('PermissionRequest', 'rm -rf "$DIR"/*', { permission_mode: 'bypassPermissions' }));
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout).hookSpecificOutput).toMatchObject({ hookEventName: 'PermissionRequest', decision: { behavior: 'deny' } });
  });

  it('PermissionRequest leaves other modes to the user', () => {
    for (const permission_mode of ['default', 'acceptEdits', 'plan', 'auto']) {
      expect(run(event('PermissionRequest', 'npm publish', { permission_mode }))).toMatchObject({ status: 0, stdout: '' });
    }
  });

  it('never blocks on input it cannot read', () => {
    expect(run('not json')).toMatchObject({ status: 0, stdout: '' });
    expect(run({ hook_event_name: 'PreToolUse', tool_name: 'Bash' })).toMatchObject({ status: 0 });
  });
});
