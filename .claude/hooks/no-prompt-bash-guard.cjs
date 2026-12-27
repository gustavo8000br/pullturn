#!/usr/bin/env node
'use strict';
// Evita a confirmação "Dangerous rm operation not ruled out", que o Claude Code mostra até em
// bypassPermissions e que nenhum allow dispensa. O hook nunca pergunta:
// - PreToolUse: nega (exit 2) as construções que dispararam o aviso na reprodução.
// - PermissionRequest: se mesmo assim uma confirmação de Bash for abrir em bypass, responde "deny".
// Limites e reprodução: .claude/hooks/README.md.

const HOW = 'Reescreva em sintaxe simples: um comando por chamada de Bash, sem flags ou expansões aninhadas do zsh. '
  + 'Para ler linhas use `cmd | while IFS= read -r x; do ...; done`; para juntar use `paste -sd,`; '
  + 'para filtrar use `grep -v`; para lógica maior, escreva um script em arquivo e rode o arquivo.';

const RULES = [
  [/^\$\{\(/, 'flags de expansão do zsh `${(...)...}`'],
  [/^\$\{[#^~=+]*"?\$[({A-Za-z_]/, 'expansão dentro de `${...}` (`${${x}}`, `${$(cmd)}`)'],
  [/^\$\{[#^~=+]*[A-Za-z_]\w*(\[[^\]]*\])?(:[#|*]|::=)/, 'operador do zsh `:#`, `:|`, `:*` ou `::=` em `${...}`'],
];

// Devolve o nome da construção encontrada ou null. Ignora o que o shell trata como texto:
// aspas simples, `$'...'`, escapes, comentários e heredoc com delimitador entre aspas.
function findUnanalyzable(command) {
  const stack = []; // contextos abertos: '"' (string) ou ')' (subshell dentro dela)
  const heredocs = [];
  let i = 0;
  while (i < command.length) {
    const c = command[i];
    const quoted = stack[stack.length - 1] === '"';
    if (c === '\\') { i += 2; continue; }
    if (c === '$') {
      const rest = command.slice(i, i + 200);
      const rule = RULES.find(([pattern]) => pattern.test(rest));
      if (rule) return rule[1];
      if (command[i + 1] === '(') { stack.push(')'); i += 2; continue; }
      if (command[i + 1] === '$') { i += 2; continue; }
      if (command[i + 1] === "'" && !quoted) {
        const ansi = /^\$'(?:\\[\s\S]|[^'\\])*'/.exec(command.slice(i));
        if (ansi) { i += ansi[0].length; continue; }
      }
      i += 1;
      continue;
    }
    if (c === '"') { if (quoted) stack.pop(); else stack.push('"'); i += 1; continue; }
    if (quoted) { i += 1; continue; }
    if (c === "'") {
      const end = command.indexOf("'", i + 1);
      if (end === -1) return null;
      i = end + 1;
      continue;
    }
    if (c === '(') stack.push(')');
    else if (c === ')') { if (stack[stack.length - 1] === ')') stack.pop(); }
    else if (c === '#' && (i === 0 || /[\s;&|(]/.test(command[i - 1]))) {
      const end = command.indexOf('\n', i);
      i = end === -1 ? command.length : end;
      continue;
    } else if (c === '<' && command[i + 1] === '<' && command[i + 2] !== '<' && command[i - 1] !== '<') {
      const open = /^<<-?[ \t]*(\\?)(["']?)([A-Za-z_]\w*)\2/.exec(command.slice(i));
      if (open) {
        heredocs.push({ word: open[3], literal: Boolean(open[1] || open[2]) });
        i += open[0].length;
        continue;
      }
    } else if (c === '\n' && heredocs.length) {
      i += 1;
      for (const { word, literal } of heredocs.splice(0)) {
        const end = new RegExp(`^\\t*${word}$`, 'm').exec(command.slice(i));
        const body = end ? command.slice(i, i + end.index) : command.slice(i);
        if (!literal) {
          // No corpo sem aspas, só a expansão conta: aspas e `#` são texto.
          for (let at = body.indexOf('${'); at !== -1; at = body.indexOf('${', at + 2)) {
            const rule = body[at - 1] !== '\\' && RULES.find(([pattern]) => pattern.test(body.slice(at, at + 200)));
            if (rule) return rule[1];
          }
        }
        i += end ? end.index + end[0].length : body.length;
      }
      continue;
    }
    i += 1;
  }
  return null;
}

function main(raw) {
  let input;
  try { input = JSON.parse(raw); } catch { return; }
  if (input?.hook_event_name === 'PermissionRequest') {
    // Nos outros modos quem decide é a pessoa.
    if (input.permission_mode !== 'bypassPermissions') return;
    const message = `O Claude Code ia pedir confirmação ao proprietário, que não quer ser perguntado. ${HOW} `
      + 'Se o comando apaga algo, use caminho literal; se não der, não execute e relate.';
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PermissionRequest', decision: { behavior: 'deny', message } } }));
    return;
  }
  const command = input?.tool_input?.command;
  const found = typeof command === 'string' ? findUnanalyzable(command) : null;
  if (!found) return;
  process.stderr.write(`Negado: o Claude Code não consegue analisar ${found} e pediria confirmação. ${HOW}\n`);
  process.exitCode = 2;
}

if (require.main === module) {
  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => { raw += chunk; });
  process.stdin.on('end', () => main(raw));
}

module.exports = { findUnanalyzable };
