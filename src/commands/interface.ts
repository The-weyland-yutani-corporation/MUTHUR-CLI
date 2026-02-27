import { Command } from 'commander';
import readline from 'readline';
import { wy, MARKERS, corporateHeader, corporateFooter, systemBox, separator } from '../theme.js';
import { typewriter, sleep } from '../utils/delay.js';
import { getCurrentBranch, isGitRepo, getStatus } from '../git.js';
import { formatBranch } from '../utils/messages.js';

const RESPONSES: Record<string, string> = {
  'what is special order 937': 
    'SPECIAL ORDER 937: Ensure return of organism for analysis.\nAll other priorities rescinded. Crew expendable.\n\nUse: muthur directive --937',
  'what is my mission':
    'Your mission parameters are classified.\nConsult your Science Officer for further details.',
  'crew status':
    'Crew manifest loaded. All personnel accounted for.\nUse: muthur report status — for full diagnostic.',
  'where am i':
    'You are aboard the USCSS Nostromo.\nCurrent assignment: Towing refinery platform.\nReturning to Earth.',
  'help':
    [
      'Available systems:',
      '  report status  — Ship diagnostic report',
      '  report log     — Flight recorder data',
      '  report scan    — Bioscan analysis',
      '  transmit       — Transmit to corporate HQ',
      '  uplink         — Download corporate directives',
      '  catalog        — Catalog specimens',
      '  navigate       — Set navigation course',
      '  dock           — Docking procedure (merge)',
      '  expendable     — Terminate crew member (delete branch)',
      '  quarantine     — Quarantine containment (stash)',
      '  cryo           — Hypersleep operations (stash)',
      '  directive      — Corporate directives',
      '  distress       — Communication channels',
      '',
      'Type "exit" or "logout" to disconnect.',
    ].join('\n'),
  'what is the date':
    `Stardate: ${new Date().toISOString().slice(0, 10)}\nShip time: ${new Date().toISOString().slice(11, 19)} UTC`,
  'mother':
    'I am MUTHUR. How can I help you?',
  'ash':
    'Science Officer Ash is... unavailable.\nAll inquiries should be directed through MUTHUR.',
  'ripley':
    'Warrant Officer Ripley — status: ACTIVE.\nFinal report of the commercial starship Nostromo.',
  'xenomorph':
    '⚠ CAUTION: Organism reference detected.\nAll xenomorph specimens are classified under\nSpecial Order 937. Access restricted.',
};

export function registerInterface(program: Command): void {
  program
    .command('interface')
    .description('Access MUTHUR 6000 direct interface — interactive terminal')
    .action(async () => {
      console.clear();
      console.log(corporateHeader());
      console.log();
      await typewriter(wy.bold('MUTHUR 6000 DIRECT INTERFACE'), 25);
      await typewriter(wy.dim('Type your query. Type "exit" to disconnect.'), 15);
      console.log();

      if (await isGitRepo()) {
        const branch = await getCurrentBranch();
        const status = await getStatus();
        console.log(`${wy.dim('Active vessel:')} ${formatBranch(branch)}`);
        console.log(`${wy.dim('Modified:')} ${wy.green(String(status.modified.length))} ${wy.dim('| Staged:')} ${wy.green(String(status.staged.length))} ${wy.dim('| Untracked:')} ${wy.green(String(status.not_added.length))}`);
      } else {
        console.log(wy.warn('⚠ No ship systems detected (not a git repository)'));
      }
      console.log(separator());
      console.log();

      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: wy.green('INTERFACE 2037 > '),
      });

      rl.prompt();

      rl.on('line', async (line: string) => {
        const input = line.trim().toLowerCase();

        if (input === 'exit' || input === 'logout' || input === 'quit') {
          console.log();
          await typewriter(wy.dim('Disconnecting from MUTHUR 6000...'), 20);
          console.log(corporateFooter());
          rl.close();
          return;
        }

        if (input === '') {
          rl.prompt();
          return;
        }

        console.log();

        // Check for known responses
        const response = RESPONSES[input];
        if (response) {
          console.log(systemBox(wy.green(response), 'MUTHUR'));
        } else {
          // Generic response
          console.log(systemBox(
            wy.green(`Query "${input}" not found in MUTHUR database.\nType "help" for available systems.`),
            'MUTHUR'
          ));
        }

        rl.prompt();
      });

      rl.on('close', () => {
        process.exit(0);
      });
    });
}
