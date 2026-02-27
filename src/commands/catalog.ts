import { Command } from 'commander';
import ora from 'ora';
import { wy, systemBox, MARKERS } from '../theme.js';
import { add, isGitRepo } from '../git.js';
import { ERROR_MESSAGES } from '../utils/messages.js';

export function registerCatalog(program: Command): void {
  program
    .command('catalog')
    .description('Catalog specimens for transport (git add)')
    .option('-f, --file <path>', 'Specific specimen to catalog')
    .option('-a, --all', 'Catalog all specimens in current sector')
    .action(async (opts) => {
      if (!(await isGitRepo())) {
        console.log(ERROR_MESSAGES.notGitRepo);
        return;
      }

      if (!opts.file && !opts.all) {
        console.log(`${MARKERS.caution} Specify specimen with ${wy.bright('--file <path>')} or catalog all with ${wy.bright('--all')}`);
        return;
      }

      const target = opts.all ? '.' : opts.file;
      const label = opts.all ? 'all specimens' : opts.file;

      const spinner = ora({ text: wy.dim(`Cataloging ${label}...`), color: 'green' }).start();

      try {
        await add(target);
        spinner.succeed(wy.green(`Specimen cataloged: ${wy.bright(label)}`));
        console.log();
        console.log(systemBox(
          `${MARKERS.system} Specimen${opts.all ? 's' : ''} cataloged and staged for transport.\n${wy.dim('Ready for transmission via')} ${wy.bright('muthur transmit')}`,
          'CATALOG UPDATED'
        ));
      } catch (err: any) {
        spinner.fail(wy.error('Cataloging failed'));
        console.log(wy.danger(err.message));
      }
    });
}
