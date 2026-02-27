import { Command } from 'commander';
import { startShell } from '../shell.js';

export function registerInterface(program: Command): void {
  program
    .command('interface')
    .description('Access MUTHUR 6000 direct interface — interactive terminal')
    .action(async () => {
      await startShell();
    });
}
