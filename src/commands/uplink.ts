import { Command } from 'commander';
import ora from 'ora';
import { wy, systemBox, MARKERS } from '../theme.js';
import { pull, getCurrentBranch, isGitRepo } from '../git.js';
import { ERROR_MESSAGES, transmissionHeader, formatBranch } from '../utils/messages.js';

export function registerUplink(program: Command): void {
  program
    .command('uplink')
    .description('Download directives from corporate mainframe (git pull)')
    .action(async () => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const branch = await getCurrentBranch();

      console.log(transmissionHeader('DOWNLINK'));
      console.log(`${wy.dim('Branch:')} ${formatBranch(branch)}`);
      console.log();

      const spinner = ora({ text: wy.dim('Receiving corporate directives...'), color: 'green' }).start();

      try {
        const summary = await pull();
        spinner.succeed(wy.green('Directives received from corporate mainframe.'));
        console.log();
        console.log(systemBox(
          `${MARKERS.system} Downlink complete.\n${wy.dim('Summary:')} ${wy.green(summary)}`,
          'DOWNLINK COMPLETE'
        ));
      } catch (err: any) {
        spinner.fail(wy.error('Downlink failed'));
        console.log(wy.danger(ERROR_MESSAGES.pullFailed));
        console.log(wy.dim(err.message));
      }
    });
}
