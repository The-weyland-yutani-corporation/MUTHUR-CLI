import { simpleGit, SimpleGit, StatusResult, LogResult, DiffResult } from 'simple-git';

let _git: SimpleGit | null = null;

export function getGit(cwd?: string): SimpleGit {
  if (!_git) {
    _git = simpleGit(cwd ?? process.cwd());
  }
  return _git!;
}

export async function isGitRepo(): Promise<boolean> {
  try {
    await getGit().revparse(['--is-inside-work-tree']);
    return true;
  } catch {
    return false;
  }
}

export async function getStatus(): Promise<StatusResult> {
  return getGit().status();
}

export async function getLog(maxCount = 15): Promise<LogResult> {
  return getGit().log({ maxCount });
}

export async function getDiff(cached = false): Promise<string> {
  const args = cached ? ['--cached'] : [];
  return getGit().diff(args);
}

export async function add(files: string | string[]): Promise<void> {
  const fileList = Array.isArray(files) ? files : [files];
  await getGit().add(fileList);
}

export async function commit(message: string): Promise<string> {
  const result = await getGit().commit(message);
  return result.commit;
}

export async function push(): Promise<void> {
  await getGit().push();
}

export async function pull(): Promise<string> {
  const result = await getGit().pull();
  return `${result.summary.changes} changes, ${result.summary.insertions} insertions, ${result.summary.deletions} deletions`;
}

export async function checkout(branch: string): Promise<void> {
  await getGit().checkout(branch);
}

export async function createBranch(branch: string): Promise<void> {
  await getGit().checkoutLocalBranch(branch);
}

export async function merge(branch: string): Promise<void> {
  await getGit().merge([branch]);
}

export async function deleteBranch(branch: string): Promise<void> {
  await getGit().deleteLocalBranch(branch);
}

export async function stash(): Promise<void> {
  await getGit().stash();
}

export async function stashPop(): Promise<void> {
  await getGit().stash(['pop']);
}

export async function getRemotes(): Promise<{ name: string; refs: { fetch: string; push: string } }[]> {
  return getGit().getRemotes(true) as any;
}

export async function getCurrentBranch(): Promise<string> {
  const status = await getGit().status();
  return status.current ?? 'unknown';
}

/** Reset the singleton — used by tests for isolation. */
export function resetGit(): void {
  _git = null;
}
