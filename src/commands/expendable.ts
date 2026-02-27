import { Command } from 'commander';
import ora from 'ora';
import readline from 'readline';
import { wy, dangerBox, MARKERS } from '../theme.js';
import { deleteBranch, getCurrentBranch, isGitRepo } from '../git.js';
import { ERROR_MESSAGES, CONFIRM_MESSAGES, formatBranch } from '../utils/messages.js';
import { typewriter } from '../utils/delay.js';

function askConfirmation(prompt: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

export function registerExpendable(program: Command): void {
  program
    .command('expendable')
    .description('Terminate crew member — delete branch after merge (git branch -d)')
    .requiredOption('--crew <branch>', 'Crew member (branch) to terminate')
    .action(async (opts) => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const current = await getCurrentBranch();
      const target = opts.crew;

      if (target === current) {
        console.log(`${MARKERS.caution} Cannot terminate active crew member. Switch course first.`);
        return;
      }

      // Show dramatic warning
      console.log(dangerBox(
        [
          `${MARKERS.directive} SPECIAL ORDER`,
          '',
          `${wy.danger('CREW EXPENDABLE')}`,
          '',
          `${wy.dim('Target:')} ${formatBranch(target)}`,
          `${wy.dim('This action is irreversible.')}`,
        ].join('\n'),
        'PRIORITY OVERRIDE'
      ));

      // Require confirmation
      await typewriter(CONFIRM_MESSAGES.expendable, 15);
      const answer = await askConfirmation(wy.bright('\n> '));

      if (answer !== 'CONFIRM: CREW EXPENDABLE') {
        console.log(`\n${MARKERS.system} Order cancelled. Crew member ${formatBranch(target)} remains active.`);
        return;
      }

      console.log();
      const spinner = ora({ text: wy.dim(`Terminating crew member ${target}...`), color: 'green' }).start();

      try {
        await deleteBranch(target);
        spinner.succeed(wy.green(`Crew member ${formatBranch(target)} terminated.`));
        console.log(`${wy.dim('Branch deleted successfully.')}`);
      } catch (err: any) {
        spinner.fail(wy.error('Termination failed'));
        console.log(wy.danger(ERROR_MESSAGES.branchDeleteFailed));
        console.log(wy.dim(err.message));
      }
    });
}
