import { Command } from 'commander';
import ora from 'ora';
import { wy, systemBox, MARKERS } from '../theme.js';
import { commit, push, getCurrentBranch, isGitRepo } from '../git.js';
import { ERROR_MESSAGES, transmissionHeader, formatBranch } from '../utils/messages.js';

export function registerTransmit(program: Command): void {
  program
    .command('transmit')
    .description('Transmit payload to Weyland-Yutani corporate mainframe (git commit + push)')
    .requiredOption('-m, --message <message>', 'Transmission payload description')
    .option('--local', 'Stage transmission locally only (commit without push)')
    .action(async (opts) => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const branch = await getCurrentBranch();

      console.log(transmissionHeader('UPLINK'));
      console.log(`${wy.dim('Branch:')} ${formatBranch(branch)}`);
      console.log();

      // Commit
      const commitSpinner = ora({ text: wy.dim('Encoding transmission payload...'), color: 'green' }).start();
      
      try {
        const hash = await commit(opts.message);
        commitSpinner.succeed(wy.green(`Payload encoded — commit ${wy.bright(hash.slice(0, 7))}`));
      } catch (err: any) {
        if (err.message.includes('nothing to commit')) {
          commitSpinner.info(wy.dim('No cargo to transmit. All specimens already cataloged.'));
          return;
        }
        commitSpinner.fail(wy.error('Payload encoding failed'));
        console.log(wy.danger(err.message));
        return;
      }

      // Push (unless --local)
      if (!opts.local) {
        const pushSpinner = ora({ text: wy.dim('Transmitting to corporate mainframe...'), color: 'green' }).start();
        
        try {
          await push();
          pushSpinner.succeed(wy.green('Transmission complete — corporate mainframe updated.'));
        } catch (err: any) {
          pushSpinner.fail(wy.error('Uplink transmission failed'));
          console.log(wy.danger(err.message));
          return;
        }
      }

      console.log();
      console.log(systemBox(
        `${MARKERS.system} Transmission successful.\n${wy.dim('Payload delivered to Weyland-Yutani HQ.')}`,
        'UPLINK COMPLETE'
      ));
    });
}
