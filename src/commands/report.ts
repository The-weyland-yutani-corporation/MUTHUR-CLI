import { Command } from 'commander';
import ora from 'ora';
import { wy, systemBox, MARKERS, separator } from '../theme.js';
import { getStatus, getLog, getDiff, getCurrentBranch, isGitRepo } from '../git.js';
import { STATUS_LABELS, ERROR_MESSAGES, formatBranch } from '../utils/messages.js';

export function registerReport(program: Command): void {
  const report = program
    .command('report')
    .description('Ship diagnostic systems — status, flight log, bioscan');

  report
    .command('status')
    .alias('s')
    .description('Run ship diagnostic report (git status)')
    .action(async () => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const spinner = ora({ text: wy.dim('Running ship diagnostics...'), color: 'green' }).start();
      
      try {
        const status = await getStatus();
        const branch = status.current ?? 'unknown';
        spinner.stop();

        const lines: string[] = [];
        lines.push(`${MARKERS.system} Ship Diagnostic Report`);
        lines.push(`${wy.dim('Current course:')} ${formatBranch(branch)}`);
        lines.push(separator());

        // Staged files
        if (status.staged.length > 0) {
          lines.push('');
          lines.push(STATUS_LABELS.staged);
          for (const f of status.staged) {
            lines.push(`  ${wy.bright('+')} ${wy.green(f)}`);
          }
        }

        // Modified files
        if (status.modified.length > 0) {
          lines.push('');
          lines.push(STATUS_LABELS.modified);
          for (const f of status.modified) {
            lines.push(`  ${wy.warn('~')} ${wy.warn(f)}`);
          }
        }

        // Untracked files
        if (status.not_added.length > 0) {
          lines.push('');
          lines.push(STATUS_LABELS.untracked);
          for (const f of status.not_added) {
            lines.push(`  ${wy.danger('?')} ${wy.danger(f)}`);
          }
        }

        // Clean state
        if (status.staged.length === 0 && status.modified.length === 0 && status.not_added.length === 0) {
          lines.push('');
          lines.push(STATUS_LABELS.clean);
        }

        console.log(systemBox(lines.join('\n'), 'DIAGNOSTIC REPORT'));
      } catch (err: any) {
        spinner.fail(wy.error('Diagnostic scan failed'));
        console.log(wy.danger(err.message));
      }
    });

  report
    .command('log')
    .alias('l')
    .description('Access flight recorder data (git log)')
    .option('-n, --count <number>', 'Number of entries to display', '10')
    .action(async (opts) => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const spinner = ora({ text: wy.dim('Accessing flight recorder...'), color: 'green' }).start();
      
      try {
        const count = parseInt(opts.count, 10);
        const log = await getLog(count);
        spinner.stop();

        const lines: string[] = [];
        lines.push(`${MARKERS.system} Flight Recorder Playback`);
        lines.push(separator());

        for (const entry of log.all) {
          const hash = wy.dim(entry.hash.slice(0, 7));
          const date = wy.dim(entry.date.slice(0, 10));
          const author = wy.green(entry.author_name);
          const msg = wy.bright(entry.message);
          lines.push(`  ${hash} ${date} ${author}`);
          lines.push(`         ${msg}`);
          lines.push('');
        }

        console.log(systemBox(lines.join('\n'), 'FLIGHT RECORDER'));
      } catch (err: any) {
        spinner.fail(wy.error('Flight recorder access failed'));
        console.log(wy.danger(err.message));
      }
    });

  report
    .command('scan')
    .alias('d')
    .description('Run bioscan analysis (git diff)')
    .option('--staged', 'Scan staged specimens only')
    .action(async (opts) => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      const spinner = ora({ text: wy.dim('Running bioscan...'), color: 'green' }).start();
      
      try {
        const diff = await getDiff(opts.staged ?? false);
        spinner.stop();

        if (!diff || diff.trim().length === 0) {
          console.log(`${MARKERS.system} Bioscan complete — no anomalies detected.`);
          return;
        }

        console.log(`${MARKERS.system} Bioscan Results\n`);
        
        // Colorize diff output
        const diffLines = diff.split('\n').map(line => {
          if (line.startsWith('+') && !line.startsWith('+++')) return wy.bright(line);
          if (line.startsWith('-') && !line.startsWith('---')) return wy.danger(line);
          if (line.startsWith('@@')) return wy.dim(line);
          if (line.startsWith('diff')) return wy.bold(line);
          return wy.green(line);
        });

        console.log(diffLines.join('\n'));
      } catch (err: any) {
        spinner.fail(wy.error('Bioscan failed'));
        console.log(wy.danger(err.message));
      }
    });
}
