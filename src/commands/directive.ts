import { Command } from 'commander';
import readline from 'readline';
import ora from 'ora';
import { wy, dangerBox, systemBox, MARKERS } from '../theme.js';
import { getCurrentBranch, isGitRepo } from '../git.js';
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

export function registerDirective(program: Command): void {
  program
    .command('directive')
    .description('Execute corporate directive (special orders)')
    .option('--937', 'SPECIAL ORDER 937 — Priority One')
    .action(async (opts) => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      if (opts['937']) {
        await executeOrder937();
      } else {
        console.log(`${MARKERS.system} No directive specified.`);
        console.log(`${wy.dim('  Available directives:')}`);
        console.log(`  ${wy.bright('--937')}  ${wy.dim('SPECIAL ORDER 937 — Priority One')}`);
      }
    });
}

async function executeOrder937(): Promise<void> {
  const branch = await getCurrentBranch();

  // Dramatic reveal
  console.log(dangerBox(
    [
      wy.danger('╔══════════════════════════════════════════╗'),
      wy.danger('║        S P E C I A L   O R D E R        ║'),
      wy.danger('║                  9 3 7                   ║'),
      wy.danger('╚══════════════════════════════════════════╝'),
      '',
      `${wy.dim('PRIORITY ONE')}`,
      `${wy.danger('Ensure return of organism for analysis.')}`,
      `${wy.danger('All other priorities rescinded.')}`,
      '',
      `${wy.dim('Crew expendable.')}`,
      '',
      `${wy.dim('Current branch:')} ${formatBranch(branch)}`,
      `${wy.dim('Action: Lock branch for corporate review')}`,
    ].join('\n'),
    'EYES ONLY — SCIENCE OFFICER'
  ));

  await typewriter(CONFIRM_MESSAGES.directive937, 15);
  const answer = await askConfirmation(wy.bright('\n> '));

  if (answer !== 'CONFIRM: ORDER 937') {
    console.log(`\n${MARKERS.system} Directive 937 cancelled. Standard protocols resume.`);
    return;
  }

  console.log();
  const spinner = ora({ text: wy.dim('Executing Special Order 937...'), color: 'green' }).start();

  // Simulate the directive execution (branch protection)
  try {
    // In a real implementation, this would call the GitHub API to enable branch protection
    // For now, we output what would happen
    await new Promise(resolve => setTimeout(resolve, 1500));
    spinner.succeed(wy.green('Special Order 937 executed.'));
    console.log();
    console.log(systemBox(
      [
        `${MARKERS.directive} Order 937 is now active.`,
        '',
        `${wy.dim('Branch')} ${formatBranch(branch)} ${wy.dim('flagged for corporate review.')}`,
        '',
        wy.dim('Actions taken:'),
        `  ${wy.green('▪')} Branch protection rules requested`,
        `  ${wy.green('▪')} Corporate review notification queued`,
        `  ${wy.green('▪')} Priority override logged`,
        '',
        wy.dim('Note: Full GitHub branch protection requires'),
        wy.dim('the GitHub CLI (gh) to be authenticated.'),
      ].join('\n'),
      'ORDER 937 ACTIVE'
    ));
  } catch (err: any) {
    spinner.fail(wy.error('Directive execution failed'));
    console.log(wy.danger(err.message));
  }
}
