import { Command } from 'commander';
import ora from 'ora';
import { wy, systemBox, MARKERS } from '../theme.js';
import { merge, getCurrentBranch, isGitRepo } from '../git.js';
import { ERROR_MESSAGES, formatBranch } from '../utils/messages.js';

export function registerDock(program: Command): void {
  program
    .command('dock')
    .description('Initiate docking procedure with another vessel (git merge)')
    .argument('<branch>', 'Vessel to dock with (branch name)')
    .action(async (branch: string) => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const current = await getCurrentBranch();

      console.log(`${MARKERS.system} Docking Procedure Initiated`);
      console.log(`${wy.dim('  Current vessel:')} ${formatBranch(current)}`);
      console.log(`${wy.dim('  Target vessel:')}  ${formatBranch(branch)}`);
      console.log();

      const spinner = ora({ text: wy.dim('Aligning docking clamps...'), color: 'green' }).start();

      try {
        await merge(branch);
        spinner.succeed(wy.green('Docking complete — vessels merged successfully.'));
        console.log();
        console.log(systemBox(
          `${MARKERS.system} Docking procedure successful.\n${wy.dim('Vessel')} ${formatBranch(branch)} ${wy.dim('merged with')} ${formatBranch(current)}`,
          'DOCKING COMPLETE'
        ));
      } catch (err: any) {
        spinner.fail(wy.error('Docking procedure failed'));
        console.log(wy.danger(ERROR_MESSAGES.mergeFailed));
        console.log(wy.dim(err.message));
      }
    });
}
