import { Command } from 'commander';
import ora from 'ora';
import { wy, systemBox, MARKERS } from '../theme.js';
import { stash, stashPop, isGitRepo } from '../git.js';
import { ERROR_MESSAGES } from '../utils/messages.js';

export function registerQuarantine(program: Command): void {
  const quarantine = program
    .command('quarantine')
    .description('Quarantine containment protocols (git stash)');

  quarantine
    .command('contain')
    .alias('stash')
    .description('Isolate contaminated changes (git stash)')
    .action(async () => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const spinner = ora({ text: wy.dim('Initiating quarantine containment...'), color: 'green' }).start();

      try {
        await stash();
        spinner.succeed(wy.green('Quarantine containment successful.'));
        console.log();
        console.log(systemBox(
          `${MARKERS.system} Changes isolated in quarantine bay.\n${wy.dim('Release with')} ${wy.bright('muthur quarantine release')}`,
          'QUARANTINE ACTIVE'
        ));
      } catch (err: any) {
        spinner.fail(wy.error('Quarantine containment failed'));
        console.log(wy.danger(err.message));
      }
    });

  quarantine
    .command('release')
    .alias('pop')
    .description('Release from quarantine (git stash pop)')
    .action(async () => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const spinner = ora({ text: wy.dim('Releasing quarantine containment...'), color: 'green' }).start();

      try {
        await stashPop();
        spinner.succeed(wy.green('Quarantine released — changes restored.'));
        console.log();
        console.log(systemBox(
          `${MARKERS.system} Specimens released from quarantine bay.\n${wy.dim('Changes have been restored to working directory.')}`,
          'QUARANTINE RELEASED'
        ));
      } catch (err: any) {
        if (err.message.includes('No stash entries')) {
          spinner.info(wy.dim('Quarantine bay is empty. No specimens in isolation.'));
        } else {
          spinner.fail(wy.error('Quarantine release failed'));
          console.log(wy.danger(err.message));
        }
      }
    });
}
