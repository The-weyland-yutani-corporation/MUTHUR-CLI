import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, writeFile, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import {
  getGit, resetGit, isGitRepo, getStatus, getCurrentBranch,
  add, commit, getLog, getDiff, createBranch, checkout,
  deleteBranch, stash, stashPop, getRemotes,
} from '../src/git.js';

let tmpDir: string;

beforeEach(async () => {
  tmpDir = await mkdtemp(join(tmpdir(), 'muthur-test-'));
  resetGit();
  const git = getGit(tmpDir);
  await git.init();
  await git.addConfig('user.email', 'muthur@weyland-yutani.corp');
  await git.addConfig('user.name', 'MUTHUR 6000');
});

afterEach(async () => {
  resetGit();
  await rm(tmpDir, { recursive: true, force: true });
});

describe('isGitRepo', () => {
  it('returns true inside a git repo', async () => {
    expect(await isGitRepo()).toBe(true);
  });

  it('returns false outside a git repo', async () => {
    resetGit();
    const nonGitDir = await mkdtemp(join(tmpdir(), 'muthur-nogit-'));
    getGit(nonGitDir);
    expect(await isGitRepo()).toBe(false);
    await rm(nonGitDir, { recursive: true, force: true });
  });
});

describe('getStatus', () => {
  it('returns status with no files', async () => {
    // Need at least one commit for status to work properly
    await writeFile(join(tmpDir, 'init.txt'), 'init');
    await add('init.txt');
    await commit('initial commit');

    const status = await getStatus();
    expect(status).toBeDefined();
    expect(status.isClean()).toBe(true);
  });

  it('shows modified files', async () => {
    await writeFile(join(tmpDir, 'file.txt'), 'hello');
    await add('file.txt');
    await commit('initial');

    await writeFile(join(tmpDir, 'file.txt'), 'modified');
    const status = await getStatus();
    expect(status.modified).toContain('file.txt');
  });
});

describe('getCurrentBranch', () => {
  it('returns the current branch name', async () => {
    await writeFile(join(tmpDir, 'init.txt'), 'init');
    await add('init.txt');
    await commit('initial commit');

    const branch = await getCurrentBranch();
    expect(typeof branch).toBe('string');
    expect(branch.length).toBeGreaterThan(0);
  });
});

describe('add & commit', () => {
  it('stages and commits a file', async () => {
    await writeFile(join(tmpDir, 'cargo.txt'), 'specimen data');
    await add('cargo.txt');
    const hash = await commit('Payload encoded');
    expect(typeof hash).toBe('string');
    expect(hash.length).toBeGreaterThan(0);
  });

  it('stages multiple files', async () => {
    await writeFile(join(tmpDir, 'a.txt'), 'a');
    await writeFile(join(tmpDir, 'b.txt'), 'b');
    await add(['a.txt', 'b.txt']);
    const status = await getStatus();
    expect(status.staged).toContain('a.txt');
    expect(status.staged).toContain('b.txt');
  });
});

describe('getLog', () => {
  it('returns log entries after commits', async () => {
    await writeFile(join(tmpDir, 'file.txt'), 'data');
    await add('file.txt');
    await commit('First log entry');

    const log = await getLog();
    expect(log.all.length).toBe(1);
    expect(log.all[0].message).toBe('First log entry');
  });

  it('respects maxCount parameter', async () => {
    await writeFile(join(tmpDir, 'f1.txt'), '1');
    await add('f1.txt');
    await commit('commit 1');
    await writeFile(join(tmpDir, 'f2.txt'), '2');
    await add('f2.txt');
    await commit('commit 2');
    await writeFile(join(tmpDir, 'f3.txt'), '3');
    await add('f3.txt');
    await commit('commit 3');

    const log = await getLog(2);
    expect(log.all.length).toBe(2);
  });
});

describe('getDiff', () => {
  it('returns diff for modified files', async () => {
    await writeFile(join(tmpDir, 'file.txt'), 'original');
    await add('file.txt');
    await commit('initial');

    await writeFile(join(tmpDir, 'file.txt'), 'changed');
    const diff = await getDiff();
    expect(diff).toContain('changed');
  });

  it('returns cached diff for staged files', async () => {
    await writeFile(join(tmpDir, 'file.txt'), 'original');
    await add('file.txt');
    await commit('initial');

    await writeFile(join(tmpDir, 'file.txt'), 'staged change');
    await add('file.txt');
    const diff = await getDiff(true);
    expect(diff).toContain('staged change');
  });
});

describe('createBranch & checkout', () => {
  it('creates and switches to a new branch', async () => {
    await writeFile(join(tmpDir, 'init.txt'), 'init');
    await add('init.txt');
    await commit('initial');

    await createBranch('feature-navigation');
    const branch = await getCurrentBranch();
    expect(branch).toBe('feature-navigation');
  });

  it('switches back to original branch', async () => {
    await writeFile(join(tmpDir, 'init.txt'), 'init');
    await add('init.txt');
    await commit('initial');

    const original = await getCurrentBranch();
    await createBranch('test-branch');
    await checkout(original);
    expect(await getCurrentBranch()).toBe(original);
  });
});

describe('deleteBranch', () => {
  it('deletes a merged branch', async () => {
    await writeFile(join(tmpDir, 'init.txt'), 'init');
    await add('init.txt');
    await commit('initial');

    const mainBranch = await getCurrentBranch();
    await createBranch('doomed-crew');
    await checkout(mainBranch);
    await deleteBranch('doomed-crew');

    const git = getGit();
    const branches = await git.branchLocal();
    expect(branches.all).not.toContain('doomed-crew');
  });
});

describe('stash & stashPop', () => {
  it('stashes and restores changes', async () => {
    await writeFile(join(tmpDir, 'file.txt'), 'original');
    await add('file.txt');
    await commit('initial');

    await writeFile(join(tmpDir, 'file.txt'), 'quarantined');
    await stash();

    const statusAfterStash = await getStatus();
    expect(statusAfterStash.isClean()).toBe(true);

    await stashPop();
    const statusAfterPop = await getStatus();
    expect(statusAfterPop.modified).toContain('file.txt');
  });
});

describe('getRemotes', () => {
  it('returns empty array when no remotes configured', async () => {
    await writeFile(join(tmpDir, 'init.txt'), 'init');
    await add('init.txt');
    await commit('initial');

    const remotes = await getRemotes();
    expect(Array.isArray(remotes)).toBe(true);
    expect(remotes.length).toBe(0);
  });
});
