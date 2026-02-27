import { Command } from 'commander';
import ora from 'ora';
import { wy, systemBox, MARKERS } from '../theme.js';
import { stash, stashPop, isGitRepo } from '../git.js';
import { ERROR_MESSAGES } from '../utils/messages.js';

export function registerCryo(program: Command): void {
  const cryo = program
    .command('cryo')
    .description('Hypersleep chamber operations (git stash)');

  cryo
    .command('enter')
    .description('Enter hypersleep — preserve current state (git stash)')
    .action(async () => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const spinner = ora({ text: wy.dim('Initiating hypersleep sequence...'), color: 'green' }).start();

      try {
        await stash();
        spinner.succeed(wy.green('Hypersleep initiated — changes preserved.'));
        console.log();
        console.log(systemBox(
          `${MARKERS.system} Crew changes placed in hypersleep.\n${wy.dim('Awaken with')} ${wy.bright('muthur cryo awaken')}`,
          'CRYO CHAMBER ACTIVE'
        ));
      } catch (err: any) {
        spinner.fail(wy.error('Hypersleep initiation failed'));
        console.log(wy.danger(err.message));
      }
    });

  cryo
    .command('awaken')
    .description('Awaken from hypersleep — restore state (git stash pop)')
    .action(async () => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const spinner = ora({ text: wy.dim('Reviving from hypersleep...'), color: 'green' }).start();

      try {
        await stashPop();
        spinner.succeed(wy.green('Crew awakened — changes restored.'));
        console.log();
        console.log(systemBox(
          `${MARKERS.system} Crew revived from hypersleep.\n${wy.dim('All changes have been restored.')}`,
          'CRYO REVIVAL COMPLETE'
        ));
      } catch (err: any) {
        if (err.message.includes('No stash entries')) {
          spinner.info(wy.dim('Cryo chambers empty. No crew in hypersleep.'));
        } else {
          spinner.fail(wy.error('Cryo revival failed'));
          console.log(wy.danger(err.message));
        }
      }
    });
}
