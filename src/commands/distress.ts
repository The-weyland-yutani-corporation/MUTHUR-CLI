import { Command } from 'commander';
import ora from 'ora';
import { wy, systemBox, MARKERS, separator } from '../theme.js';
import { getRemotes, isGitRepo } from '../git.js';
import { ERROR_MESSAGES } from '../utils/messages.js';

export function registerDistress(program: Command): void {
  program
    .command('distress')
    .description('Broadcast distress signal — show remote connections (git remote -v)')
    .action(async () => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const spinner = ora({ text: wy.dim('Broadcasting distress signal...'), color: 'green' }).start();

      try {
        const remotes = await getRemotes();
        spinner.stop();

        if (remotes.length === 0) {
          console.log(`${MARKERS.caution} No communication channels established.`);
          console.log(wy.dim('  No remotes configured. Add a remote to establish uplink.'));
          return;
        }

        const lines: string[] = [];
        lines.push(`${MARKERS.system} Communication Channels`);
        lines.push(separator());

        for (const remote of remotes) {
          lines.push('');
          lines.push(`  ${wy.bright(remote.name)}`);
          lines.push(`    ${wy.dim('Fetch:')} ${wy.green(remote.refs.fetch)}`);
          lines.push(`    ${wy.dim('Push:')}  ${wy.green(remote.refs.push)}`);
        }

        console.log(systemBox(lines.join('\n'), 'DISTRESS SIGNAL'));
      } catch (err: any) {
        spinner.fail(wy.error('Signal broadcast failed'));
        console.log(wy.danger(err.message));
      }
    });
}
