import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawn } from 'child_process';
import { mkdtemp, writeFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { simpleGit } from 'simple-git';

const CLI_PATH = join(import.meta.dirname, '..', 'src', 'index.ts');

function startShell(cwd: string): { process: ReturnType<typeof spawn>; output: () => string; write: (text: string) => void; waitFor: (pattern: string | RegExp, timeout?: number) => Promise<string> } {
  let buffer = '';
  const child = spawn('npx', ['tsx', CLI_PATH], {
    cwd,
    env: { ...process.env, FORCE_COLOR: '0' },
    stdio: ['pipe', 'pipe', 'pipe'],
    shell: true,
  });

  child.stdout!.on('data', (data: Buffer) => { buffer += data.toString(); });
  child.stderr!.on('data', (data: Buffer) => { buffer += data.toString(); });

  return {
    process: child,
    output: () => buffer,
    write: (text: string) => { child.stdin!.write(text + '\n'); },
    waitFor: (pattern: string | RegExp, timeout = 10000) => {
      return new Promise((resolve, reject) => {
        const start = Date.now();
        const check = () => {
          const match = typeof pattern === 'string'
            ? buffer.includes(pattern)
            : pattern.test(buffer);
          if (match) {
            resolve(buffer);
          } else if (Date.now() - start > timeout) {
            reject(new Error(`Timeout waiting for "${pattern}". Got:\n${buffer}`));
          } else {
            setTimeout(check, 200);
          }
        };
        check();
      });
    },
  };
}

let tmpDir: string;
let activeShell: ReturnType<typeof startShell> | null = null;

beforeEach(async () => {
  tmpDir = await mkdtemp(join(tmpdir(), 'muthur-shell-'));
  const git = simpleGit(tmpDir);
  await git.init();
  await git.addConfig('user.email', 'muthur@weyland-yutani.corp');
  await git.addConfig('user.name', 'MUTHUR 6000');
  await writeFile(join(tmpDir, 'init.txt'), 'init');
  await git.add('init.txt');
  await git.commit('initial commit');
});

afterEach(async () => {
  if (activeShell) {
    activeShell.process.kill();
    // Wait for process to exit before cleanup
    await new Promise<void>((resolve) => {
      activeShell!.process.on('close', () => resolve());
      setTimeout(resolve, 2000);
    });
    activeShell = null;
  }
  try {
    await rm(tmpDir, { recursive: true, force: true });
  } catch {
    // Windows EBUSY — ignore
  }
});

describe('Shell REPL', () => {
  it('boot sequence completes and shows prompt', async () => {
    activeShell = startShell(tmpDir);
    await activeShell.waitFor('INTERFACE 2037', 15000);
    expect(activeShell.output()).toContain('MUTHUR');
  }, 20000);

  it('help command shows available systems', async () => {
    activeShell = startShell(tmpDir);
    await activeShell.waitFor('INTERFACE 2037', 15000);
    activeShell.write('help');
    await activeShell.waitFor('report', 5000);
    expect(activeShell.output()).toContain('report');
    expect(activeShell.output()).toContain('transmit');
  }, 25000);

  it('exit command gracefully disconnects', async () => {
    activeShell = startShell(tmpDir);
    await activeShell.waitFor('INTERFACE 2037', 15000);
    activeShell.write('exit');
    await new Promise<void>((resolve) => {
      activeShell!.process.on('close', () => resolve());
      setTimeout(resolve, 5000);
    });
    activeShell = null; // Already exited
  }, 25000);
});
