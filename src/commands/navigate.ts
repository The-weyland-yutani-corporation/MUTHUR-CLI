import { Command } from 'commander';
import ora from 'ora';
import { wy, systemBox, MARKERS, separator } from '../theme.js';
import { checkout, createBranch, getCurrentBranch, isGitRepo } from '../git.js';
import { ERROR_MESSAGES, formatBranch } from '../utils/messages.js';

export function registerNavigate(program: Command): void {
  program
    .command('navigate')
    .description('Set navigation course (git checkout / branch)')
    .option('-c, --course <branch>', 'Set course to existing destination')
    .option('-n, --chart <branch>', 'Chart new course (create branch)')
    .action(async (opts) => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      if (!opts.course && !opts.chart) {
        const current = await getCurrentBranch();
        console.log(`${MARKERS.system} Current course: ${formatBranch(current)}`);
        console.log(`${wy.dim('  Set course with')} ${wy.bright('--course <branch>')} ${wy.dim('or chart new with')} ${wy.bright('--chart <branch>')}`);
        return;
      }

      if (opts.chart) {
        const spinner = ora({ text: wy.dim(`Charting new course: ${opts.chart}...`), color: 'green' }).start();
        try {
          await createBranch(opts.chart);
          spinner.succeed(wy.green(`New course charted: ${formatBranch(opts.chart)}`));
          console.log();
          console.log(systemBox(
            `${MARKERS.system} Navigation updated.\n${wy.dim('New heading:')} ${formatBranch(opts.chart)}`,
            'COURSE PLOTTED'
          ));
        } catch (err: any) {
          spinner.fail(wy.error('Failed to chart new course'));
          console.log(wy.danger(err.message));
        }
        return;
      }

      if (opts.course) {
        const spinner = ora({ text: wy.dim(`Setting course to: ${opts.course}...`), color: 'green' }).start();
        try {
          await checkout(opts.course);
          spinner.succeed(wy.green(`Course set: ${formatBranch(opts.course)}`));
          console.log();
          console.log(systemBox(
            `${MARKERS.system} Navigation updated.\n${wy.dim('Current heading:')} ${formatBranch(opts.course)}`,
            'COURSE SET'
          ));
        } catch (err: any) {
          spinner.fail(wy.error('Navigation failed'));
          console.log(wy.danger(ERROR_MESSAGES.branchNotFound));
        }
      }
    });
}
