import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

// RAI-160: "Stop" in the installer and the way back through item 1 (story OPS-5, ux-plan-stop.md).
const root = fileURLToPath(new URL('../../', import.meta.url));
const packager = join(root, 'apps/infra/scripts/package-installer.mjs');
const PROJECT = 'subarushogun-gi-twitch-queue-bot';
const TAG = 'v1.0.0-a1b2c3d-beta';
const filter = `--filter label=com.docker.compose.project=${PROJECT}`;

const FAKE_DOCKER = `#!/bin/sh
printf '%s\\n' "$*" >> "$FAKE_STATE/calls"
running() { awk -v s="$1" 's=="" || $2==s {print $1}' "$FAKE_STATE/running"; }
case "$*" in
  'compose version') exit 0 ;;
  'info --format {{.Architecture}}') [ "\${FAKE_DAEMON:-up}" = down ] && exit 1; printf '%s\\n' "\${FAKE_ARCH-x86_64}" ;;
  'ps --quiet ${filter}') [ "\${FAKE_FAIL:-}" = ps ] && exit 1; running '' ;;
  'ps --quiet ${filter} --filter label=com.docker.compose.service=db') running db ;;
  'ps --quiet ${filter} --filter label=com.docker.compose.service=bot') running bot ;;
  'ps --all --quiet ${filter}') [ "\${FAKE_FAIL:-}" = inventory ] && exit 1; running '' ;;
  'volume ls --quiet ${filter}') printf '%s\\n' product-volume ;;
  stop\\ *)
    shift
    for id in "$@"; do
      [ "\${FAKE_FAIL:-}" = "stop-$id" ] && exit 1
      awk -v id="$id" '$1!=id' "$FAKE_STATE/running" > "$FAKE_STATE/next"; mv "$FAKE_STATE/next" "$FAKE_STATE/running"
    done ;;
  'image inspect '*) [ -f "$FAKE_STATE/image" ] || { printf '%s\\n' 'No such image' >&2; exit 1; } ;;
  pull\\ *) [ "\${FAKE_FAIL:-}" = pull ] && exit 1; : > "$FAKE_STATE/image" ;;
  compose\\ *' pull') [ "\${FAKE_FAIL:-}" = compose-pull ] && exit 1 ;;
  compose\\ *' up -d') printf 'bot1 bot\\ndb1 db\\n' > "$FAKE_STATE/running" ;;
esac
exit 0
`;
// port_busy calls: nc -z -w 1 127.0.0.1 PORT
const FAKE_NC = '#!/bin/sh\n[ "$5" = "${FAKE_BUSY_PORT:-none}" ]\n';

const posix = process.platform === 'win32' ? describe.skip : describe;

posix('installer Stop and return (RAI-160)', () => {
  let artifacts;
  let installer;
  let otherInstaller;
  const fixtures = [];

  beforeAll(async () => {
    artifacts = await mkdtemp(join(tmpdir(), 'queuebot-stop-artifacts-'));
    for (const [name, tag] of [['same', TAG], ['other', 'v1.0.1-a1b2c3d-beta']]) {
      const result = spawnSync(process.execPath, [packager, '--platform', 'linux', '--output', join(artifacts, name), '--image-tag', `${tag}@sha256:${'a'.repeat(64)}`], { cwd: root, encoding: 'utf8' });
      expect(result.status, result.stderr).toBe(0);
    }
    installer = join(artifacts, 'same', 'subarushogun_twich_bot_setup.sh');
    otherInstaller = join(artifacts, 'other', 'subarushogun_twich_bot_setup.sh');
  });
  afterAll(async () => { await rm(artifacts, { recursive: true, force: true }); });
  afterEach(async () => { await Promise.all(fixtures.splice(0).map((path) => rm(path, { recursive: true, force: true }))); });

  async function fixture({ locale = 'en', install = true } = {}) {
    const base = await mkdtemp(join(tmpdir(), 'queuebot-stop-'));
    fixtures.push(base);
    const state = join(base, 'state');
    const bin = join(base, 'bin');
    const home = join(base, 'product');
    await Promise.all([mkdir(state), mkdir(bin)]);
    await writeFile(join(bin, 'docker'), FAKE_DOCKER);
    await writeFile(join(bin, 'nc'), FAKE_NC);
    await Promise.all([chmod(join(bin, 'docker'), 0o755), chmod(join(bin, 'nc'), 0o755)]);
    await writeFile(join(state, 'running'), '');
    const env = {
      ...process.env, HOME: base, PATH: `${bin}:${process.env.PATH}`, FAKE_STATE: state,
      QUEUEBOT_INSTALL_HOME: home, QUEUEBOT_DOCKER_BIN: join(bin, 'docker'), QUEUEBOT_TEST_MODE: '1',
    };
    const run = (input, { args = [], extra = {}, artifact = installer } = {}) => {
      const result = spawnSync('sh', [artifact, ...args], { input, encoding: 'utf8', env: { ...env, ...extra }, timeout: 15_000 });
      return { status: result.status, text: `${result.stdout}\n${result.stderr}` };
    };
    const read = (path) => readFile(join(home, path), 'utf8');
    const calls = async () => (await readFile(join(state, 'calls'), 'utf8')).split('\n').filter(Boolean);
    const reset = () => writeFile(join(state, 'calls'), '');
    if (install) {
      const first = run('', { args: ['--silent', 'install', '--locale', locale, '--port', '3111'] });
      expect(first.status, first.text).toBe(0);
      await reset();
    }
    return { base, state, home, run, read, calls, reset };
  }

  const stops = (calls) => calls.filter((call) => call.startsWith('stop '));
  const downloads = (calls) => calls.filter((call) => /^pull | pull$/.test(call));

  it.each([
    ['pt-BR', '4) Parar', 's', 'Bot parado'],
    ['en', '4) Stop', 'YES', 'Bot stopped'],
    ['es', '4) Detener', 'sí', 'Bot detenido'],
  ])('stops bot first and database last after a yes, keeping every file (%s)', async (locale, menu, yes, done) => {
    const f = await fixture({ locale });
    const before = [await f.read('.env'), await f.read('compose.yaml')];
    const result = f.run(`4\n${yes}\n0\n`);
    expect(result.status, result.text).toBe(0);
    expect(result.text).toContain(menu);
    expect(result.text).toContain(done);
    const calls = await f.calls();
    expect(stops(calls)).toEqual(['stop bot1', 'stop db1']);
    expect(calls.some((call) => call.startsWith('compose --'))).toBe(false);
    expect([await f.read('.env'), await f.read('compose.yaml')]).toEqual(before);
  });

  it.each([['\n0\n'], ['n\n0\n'], ['maybe\n0\n'], ['']])('cancels without stopping anything for %j', async (answer) => {
    const f = await fixture();
    const result = f.run(`4\n${answer}`);
    expect(result.status, result.text).toBe(0);
    expect(result.text).toContain('Nothing changed. The bot is still running.');
    expect(stops(await f.calls())).toEqual([]);
  });

  it('reports not running without asking', async () => {
    const f = await fixture();
    await writeFile(join(f.state, 'running'), '');
    const result = f.run('4\n0\n');
    expect(result.status, result.text).toBe(0);
    expect(result.text).toContain('The bot is not running on this computer.');
    expect(result.text).not.toContain('Stop now?');
  });

  it.each([['ps', []], ['stop-bot1', ['stop bot1']], ['stop-db1', ['stop bot1', 'stop db1']]])('never claims success when %s fails, and the menu comes back', async (failure, expected) => {
    const f = await fixture();
    // A failed query ends the action before the question.
    const result = f.run(failure === 'ps' ? '4\n0\n' : '4\ny\n0\n', { extra: { FAKE_FAIL: failure } });
    expect(result.status, result.text).toBe(1);
    expect(result.text).toContain('Could not confirm that the bot stopped.');
    expect(result.text).not.toContain('Bot stopped.');
    expect(result.text.match(/4\) Stop {3}0\) Exit/g)).toHaveLength(2);
    expect(stops(await f.calls())).toEqual(expected);
  });

  it('returns the last action result, not an earlier failure', async () => {
    const f = await fixture();
    const result = f.run('1\n4\ny\n0\n', { extra: { FAKE_BUSY_PORT: '3111', FAKE_FAIL: 'inventory' }, artifact: otherInstaller });
    expect(result.status, result.text).toBe(0);
    expect(result.text).toContain('Bot stopped.');
  });

  it('works with a corrupted compose.yaml and no .env, creating no files', async () => {
    const f = await fixture();
    await writeFile(join(f.home, 'compose.yaml'), ':::not yaml');
    await rm(join(f.home, '.env'));
    const result = f.run('', { args: ['--silent', 'stop'] });
    expect(result.status, result.text).toBe(0);
    expect(result.text).not.toContain('Parar agora?');
    expect(stops(await f.calls())).toEqual(['stop bot1', 'stop db1']);
    expect(existsSync(join(f.home, '.env'))).toBe(false);
    expect(await f.read('compose.yaml')).toBe(':::not yaml');
  });

  it('exits 0 for --silent stop when already stopped and 1 when it fails', async () => {
    const f = await fixture();
    expect(f.run('', { args: ['--silent', 'stop', '--keep-data'] }).status).toBe(0);
    expect(f.run('', { args: ['--silent', 'stop'] }).status).toBe(0);
    expect(f.run('', { args: ['--silent', 'stop'], extra: { FAKE_FAIL: 'ps' } }).status).toBe(1);
  });

  it.each([[['--erase-data']], [['--erase-data', '--confirm-erase']], [['--locale', 'en']], [['--port', '3000']]])('refuses stop with %j before touching Docker', async (options) => {
    const f = await fixture();
    expect(f.run('', { args: ['--silent', 'stop', ...options] }).status).toBe(2);
    expect(await f.calls()).toEqual([]);
  });

  it('lists stop in --help and in the accepted actions', async () => {
    const f = await fixture({ install: false });
    expect(f.run('', { args: ['--help'] }).text).toContain('[install|update|uninstall|stop]');
    expect(f.run('', { args: ['--silent'] }).text).toContain('install, update, uninstall, or stop');
  });

  it.each([['1\n0\n'], ['2\n0\n'], ['3\n0\n'], ['4\n0\n']])('explains a closed Docker for action %j', async (input) => {
    const f = await fixture();
    const result = f.run(input, { extra: { FAKE_DAEMON: 'down' } });
    expect(result.status, result.text).toBe(1);
    expect(result.text).toContain('Docker is installed but did not respond.');
    expect(result.text.includes('Could not check whether the bot is running.')).toBe(input.startsWith('4'));
  });

  it('reports an empty architecture as unavailable', async () => {
    const f = await fixture();
    expect(f.run('1\n0\n', { extra: { FAKE_ARCH: '' } }).text).toContain('Could not detect the Docker architecture.');
  });

  it('comes back after Stop without any download', async () => {
    const f = await fixture();
    const before = await f.read('.env');
    f.run('', { args: ['--silent', 'stop'] });
    await f.reset();
    const result = f.run('1\n0\n');
    expect(result.status, result.text).toBe(0);
    expect(result.text).toContain('[2/4] This version is already on this computer');
    const calls = await f.calls();
    expect(downloads(calls)).toEqual([]);
    expect(calls.some((call) => call.endsWith(' up -d'))).toBe(true);
    expect(await f.read('.env')).toBe(before);
  });

  it('asks before moving to another version and changes nothing without a yes', async () => {
    const f = await fixture();
    const before = await f.read('.env');
    const result = f.run('1\n\n0\n', { artifact: otherInstaller });
    expect(result.status, result.text).toBe(0);
    expect(result.text).toContain(`Installed version: ${TAG}\n`);
    expect(result.text).toContain("This installer's version: v1.0.1-a1b2c3d-beta\n");
    expect(result.text).toContain('Nothing changed.');
    expect((await f.calls()).filter((call) => / up -d$|pull/.test(call))).toEqual([]);
    expect(await f.read('.env')).toBe(before);
  });

  it('shows the version notice without asking in --silent', async () => {
    const f = await fixture();
    const result = f.run('', { args: ['--silent', 'install'], artifact: otherInstaller });
    expect(result.status, result.text).toBe(0);
    expect(result.text).toContain('Installed version:');
    expect(result.text).not.toContain('Continue? (y/N)');
    expect(await f.read('.env')).toContain('IMAGE_TAG=v1.0.1-a1b2c3d-beta@');
  });

  it('treats a failed inventory as an error, never as an empty installation', async () => {
    const f = await fixture();
    const before = await f.read('.env');
    const result = f.run('1\n0\n', { extra: { FAKE_FAIL: 'inventory' }, artifact: otherInstaller });
    expect(result.status, result.text).toBe(1);
    expect(await f.read('.env')).toBe(before);
  });

  it.each(['pull', 'compose-pull'])('keeps the saved version when %s fails', async (failure) => {
    const f = await fixture();
    await rm(join(f.state, 'image'));
    const result = f.run('1\ny\n0\n', { extra: { FAKE_FAIL: failure }, artifact: otherInstaller });
    expect(result.status, result.text).toBe(1);
    expect(result.text).not.toContain('already on this computer');
    expect(await f.read('.env')).toContain(`IMAGE_TAG=${TAG}@`);
    const retry = f.run('1\ny\n0\n', { artifact: otherInstaller });
    expect(retry.status, retry.text).toBe(0);
    expect(await f.read('.env')).toContain('IMAGE_TAG=v1.0.1-a1b2c3d-beta@');
  });

  it('does not touch anything when another program holds the saved port', async () => {
    const f = await fixture();
    await writeFile(join(f.state, 'running'), '');
    const before = await f.read('.env');
    const result = f.run('1\n0\n', { extra: { FAKE_BUSY_PORT: '3111' } });
    expect(result.status, result.text).toBe(1);
    expect(result.text).toContain('Another program is using port 3111.');
    expect((await f.calls()).filter((call) => call.startsWith('compose --'))).toEqual([]);
    expect(await f.read('.env')).toBe(before);
  });

  it('refuses a busy new port in --silent install --port', async () => {
    const f = await fixture();
    const result = f.run('', { args: ['--silent', 'install', '--port', '3222'], extra: { FAKE_BUSY_PORT: '3222' } });
    expect(result.status, result.text).toBe(1);
    expect(result.text).toContain('That port appears busy.');
    expect(await f.read('.env')).toContain('APP_PORT=3111');
  });

  it('accepts the port held by the bot itself, kept, retyped or in --silent', async () => {
    const f = await fixture();
    const busy = { FAKE_BUSY_PORT: '3111' };
    expect(f.run('1\n0\n', { extra: busy }).status).toBe(0);
    expect(f.run('', { args: ['--silent', 'install', '--port', '3111'], extra: busy }).status).toBe(0);
    const retyped = f.run('1\nn\n2\n3111\n0\n', { extra: { ...busy, QUEUEBOT_TEST_ASK_KEEP: '1' } });
    expect(retyped.status, retyped.text).toBe(0);
    expect(retyped.text).not.toContain('That port appears busy.');
  });

  it('interrupts on a failed file write, shows no success and keeps the menu', async () => {
    const f = await fixture();
    await rm(join(f.home, 'compose.yaml'));
    await mkdir(join(f.home, 'compose.yaml'));
    const result = f.run('1\n0\n');
    expect(result.status, result.text).toBe(1);
    expect(result.text).toContain('The operation did not finish.');
    expect(result.text).not.toContain('https://localhost:3111\n');
    expect(result.text.match(/4\) Stop {3}0\) Exit/g)).toHaveLength(2);
  });

  it('keeps the same message keys in pt-BR, en and es', async () => {
    const source = await readFile(join(root, 'apps/infra/installer/installer.sh'), 'utf8');
    const keys = (locale) => [...source.matchAll(new RegExp(`^ {4}${locale}:([a-z_]+)\\)`, 'gm'))].map((match) => match[1]).sort();
    expect(keys('pt-BR')).toContain('stop_explain');
    expect(keys('en')).toEqual(keys('pt-BR'));
    expect(keys('es')).toEqual(keys('pt-BR'));
  });
});
