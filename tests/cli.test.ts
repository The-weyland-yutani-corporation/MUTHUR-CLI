import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execFile } from 'child_process';
import { mkdtemp, writeFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { simpleGit } from 'simple-git';

const CLI_PATH = join(import.meta.dirname, '..', 'src', 'index.ts');

function run(args: string[], options: { cwd?: string; env?: Record<string, string> } = {}): Promise<{ stdout: string; stderr: string; code: number }> {
  return new Promise((resolve) => {
    const child = execFile('npx', ['tsx', CLI_PATH, ...args], {
      cwd: options.cwd ?? process.cwd(),
      env: { ...process.env, FORCE_COLOR: '0', NO_BOOT: '1', ...options.env },
      timeout: 15000,
      shell: true,
    }, (error, stdout, stderr) => {
      resolve({
        stdout: stdout?.toString() ?? '',
        stderr: stderr?.toString() ?? '',
        code: error?.code ? (typeof error.code === 'number' ? error.code : 1) : 0,
      });
    });
  });
}

let tmpDir: string;

beforeEach(async () => {
  tmpDir = await mkdtemp(join(tmpdir(), 'muthur-cli-'));
  const git = simpleGit(tmpDir);
  await git.init();
  await git.addConfig('user.email', 'muthur@weyland-yutani.corp');
  await git.addConfig('user.name', 'MUTHUR 6000');
  await writeFile(join(tmpDir, 'init.txt'), 'init');
  await git.add('init.txt');
  await git.commit('initial commit');
});

afterEach(async () => {
  try {
    await rm(tmpDir, { recursive: true, force: true });
  } catch {}
});

describe('CLI --version', () => {
  it('outputs version number', async () => {
    const { stdout } = await run(['--version']);
    expect(stdout.trim()).toMatch(/\d+\.\d+\.\d+/);
  });
});

describe('CLI --help', () => {
  it('shows help text and exits 0', async () => {
    const { stdout, code } = await run(['--help']);
    expect(code).toBe(0);
    expect(stdout).toContain('muthur');
  });
});

describe('CLI report status', () => {
  it('shows diagnostic output in a git repo', async () => {
    const { stdout, stderr } = await run(['report', 'status'], { cwd: tmpDir });
    const output = stdout + stderr;
    expect(output.length).toBeGreaterThan(0);
  });
});

describe('CLI report log', () => {
  it('shows flight recorder data', async () => {
    const { stdout } = await run(['report', 'log'], { cwd: tmpDir });
    expect(stdout.length).toBeGreaterThan(0);
  });
});

describe('CLI catalog', () => {
  it('catalogs specimens with --all flag', async () => {
    await writeFile(join(tmpDir, 'specimen.txt'), 'alien DNA');
    const { stdout } = await run(['catalog', '--all'], { cwd: tmpDir });
    expect(stdout.length).toBeGreaterThan(0);
  });
});

describe('CLI distress', () => {
  it('shows communication channels', async () => {
    const { stdout, stderr } = await run(['distress'], { cwd: tmpDir });
    const output = stdout + stderr;
    expect(output.length).toBeGreaterThan(0);
  });
});

describe('CLI in non-git directory', () => {
  it('shows error when not in a git repo', async () => {
    const nonGitDir = await mkdtemp(join(tmpdir(), 'muthur-nogit-'));
    try {
      const { stdout, stderr } = await run(['report', 'status'], { cwd: nonGitDir });
      const output = stdout + stderr;
      expect(output).toContain('ship systems');
    } finally {
      try { await rm(nonGitDir, { recursive: true, force: true }); } catch {}
    }
  });
});
