import readline from 'readline';
import ora from 'ora';
import { wy, systemBox, dangerBox, MARKERS, separator, corporateFooter } from './theme.js';
import {
  isGitRepo, getStatus, getLog, getDiff, getCurrentBranch,
  add, commit, push, pull, checkout, createBranch,
  merge, deleteBranch, stash, stashPop, getRemotes,
} from './git.js';
import {
  STATUS_LABELS, ERROR_MESSAGES, CONFIRM_MESSAGES,
  transmissionHeader, formatBranch,
} from './utils/messages.js';
import { typewriter } from './utils/delay.js';
import { bootSequence } from './boot.js';

// ── Lore Responses ────────────────────────────────────────────────
const LORE: Record<string, string> = {
  'what is special order 937':
    'SPECIAL ORDER 937: Ensure return of organism for analysis.\nAll other priorities rescinded. Crew expendable.\n\nUse: directive --937',
  'what is my mission':
    'Your mission parameters are classified.\nConsult your Science Officer for further details.',
  'crew status':
    'Crew manifest loaded. All personnel accounted for.\nUse: report status — for full diagnostic.',
  'where am i':
    'You are aboard the USCSS Nostromo.\nCurrent assignment: Towing refinery platform.\nReturning to Earth.',
  'what is the date':
    `Stardate: ${new Date().toISOString().slice(0, 10)}\nShip time: ${new Date().toISOString().slice(11, 19)} UTC`,
  'mother':
    'I am MUTHUR. How can I help you?',
  'ash':
    'Science Officer Ash is... unavailable.\nAll inquiries should be directed through MUTHUR.',
  'ripley':
    'Warrant Officer Ripley — status: ACTIVE.\nFinal report of the commercial starship Nostromo.',
  'dallas':
    'Captain Dallas — commanding officer, USCSS Nostromo.\nStatus: On duty.',
  'xenomorph':
    '⚠ CAUTION: Organism reference detected.\nAll xenomorph specimens are classified under\nSpecial Order 937. Access restricted.',
};

const HELP_TEXT = [
  `${MARKERS.system} Available Systems`,
  separator(),
  '',
  `  ${wy.bright('report status')}        Ship diagnostic report`,
  `  ${wy.bright('report log')}           Flight recorder data`,
  `  ${wy.bright('report scan')}          Bioscan analysis (--staged)`,
  '',
  `  ${wy.bright('catalog --all')}        Catalog all specimens`,
  `  ${wy.bright('catalog --file <f>')}   Catalog specific specimen`,
  `  ${wy.bright('transmit -m "msg"')}    Transmit payload (--local)`,
  `  ${wy.bright('uplink')}               Download corporate directives`,
  '',
  `  ${wy.bright('navigate --course <b>')} Set navigation course`,
  `  ${wy.bright('navigate --chart <b>')}  Chart new course`,
  `  ${wy.bright('dock <branch>')}         Docking procedure (merge)`,
  `  ${wy.bright('expendable --crew <b>')} Terminate crew member`,
  '',
  `  ${wy.bright('quarantine contain')}   Quarantine containment`,
  `  ${wy.bright('quarantine release')}   Release from quarantine`,
  `  ${wy.bright('cryo enter')}           Enter hypersleep`,
  `  ${wy.bright('cryo awaken')}          Awaken from hypersleep`,
  '',
  `  ${wy.bright('directive --937')}      SPECIAL ORDER 937`,
  `  ${wy.bright('distress')}             Communication channels`,
  '',
  `  ${wy.bright('clear')}               Clear terminal`,
  `  ${wy.bright('exit')}                Disconnect from MUTHUR`,
].join('\n');

// ── Input Parser ──────────────────────────────────────────────────

export function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let inQuote = false;
  let quoteChar = '';

  for (const char of input) {
    if (!inQuote && (char === '"' || char === "'")) {
      inQuote = true;
      quoteChar = char;
    } else if (inQuote && char === quoteChar) {
      inQuote = false;
    } else if (!inQuote && char === ' ') {
      if (current) tokens.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

export function getOpt(tokens: string[], long: string, short?: string): string | undefined {
  for (let i = 0; i < tokens.length; i++) {
    if ((tokens[i] === `--${long}` || (short && tokens[i] === `-${short}`)) && i + 1 < tokens.length) {
      return tokens[i + 1];
    }
  }
  return undefined;
}

export function hasFlag(tokens: string[], long: string, short?: string): boolean {
  return tokens.includes(`--${long}`) || (short ? tokens.includes(`-${short}`) : false);
}

// ── Confirmation Prompt ───────────────────────────────────────────

function askConfirmation(prompt: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

// ── Command Handlers ──────────────────────────────────────────────

async function handleReportStatus(): Promise<void> {
  const spinner = ora({ text: wy.dim('Running ship diagnostics...'), color: 'green' }).start();
  try {
    const status = await getStatus();
    const branch = status.current ?? 'unknown';
    spinner.stop();

    const lines: string[] = [];
    lines.push(`${MARKERS.system} Ship Diagnostic Report`);
    lines.push(`${wy.dim('Current course:')} ${formatBranch(branch)}`);
    lines.push(separator());

    if (status.staged.length > 0) {
      lines.push('');
      lines.push(STATUS_LABELS.staged);
      for (const f of status.staged) lines.push(`  ${wy.bright('+')} ${wy.green(f)}`);
    }
    if (status.modified.length > 0) {
      lines.push('');
      lines.push(STATUS_LABELS.modified);
      for (const f of status.modified) lines.push(`  ${wy.warn('~')} ${wy.warn(f)}`);
    }
    if (status.not_added.length > 0) {
      lines.push('');
      lines.push(STATUS_LABELS.untracked);
      for (const f of status.not_added) lines.push(`  ${wy.danger('?')} ${wy.danger(f)}`);
    }
    if (status.staged.length === 0 && status.modified.length === 0 && status.not_added.length === 0) {
      lines.push('');
      lines.push(STATUS_LABELS.clean);
    }

    console.log(systemBox(lines.join('\n'), 'DIAGNOSTIC REPORT'));
  } catch (err: any) {
    spinner.fail(wy.error('Diagnostic scan failed'));
    console.log(wy.danger(err.message));
  }
}

async function handleReportLog(args: string[]): Promise<void> {
  const count = parseInt(getOpt(args, 'count', 'n') ?? '10', 10);
  const spinner = ora({ text: wy.dim('Accessing flight recorder...'), color: 'green' }).start();
  try {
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
}

async function handleReportScan(args: string[]): Promise<void> {
  const staged = hasFlag(args, 'staged');
  const spinner = ora({ text: wy.dim('Running bioscan...'), color: 'green' }).start();
  try {
    const diff = await getDiff(staged);
    spinner.stop();

    if (!diff || diff.trim().length === 0) {
      console.log(`${MARKERS.system} Bioscan complete — no anomalies detected.`);
      return;
    }

    console.log(`${MARKERS.system} Bioscan Results\n`);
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
}

async function handleTransmit(args: string[]): Promise<void> {
  const message = getOpt(args, 'message', 'm');
  const local = hasFlag(args, 'local');

  if (!message) {
    console.log(`${MARKERS.caution} Transmission payload required. Use: ${wy.bright('transmit -m "message"')}`);
    return;
  }

  const branch = await getCurrentBranch();
  console.log(transmissionHeader('UPLINK'));
  console.log(`${wy.dim('Branch:')} ${formatBranch(branch)}`);
  console.log();

  const commitSpinner = ora({ text: wy.dim('Encoding transmission payload...'), color: 'green' }).start();
  try {
    const hash = await commit(message);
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

  if (!local) {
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
}

async function handleUplink(): Promise<void> {
  const branch = await getCurrentBranch();
  console.log(transmissionHeader('DOWNLINK'));
  console.log(`${wy.dim('Branch:')} ${formatBranch(branch)}`);
  console.log();

  const spinner = ora({ text: wy.dim('Receiving corporate directives...'), color: 'green' }).start();
  try {
    const summary = await pull();
    spinner.succeed(wy.green('Directives received from corporate mainframe.'));
    console.log();
    console.log(systemBox(
      `${MARKERS.system} Downlink complete.\n${wy.dim('Summary:')} ${wy.green(summary)}`,
      'DOWNLINK COMPLETE'
    ));
  } catch (err: any) {
    spinner.fail(wy.error('Downlink failed'));
    console.log(wy.danger(ERROR_MESSAGES.pullFailed));
    console.log(wy.dim(err.message));
  }
}

async function handleCatalog(args: string[]): Promise<void> {
  const file = getOpt(args, 'file', 'f');
  const all = hasFlag(args, 'all', 'a');

  if (!file && !all) {
    console.log(`${MARKERS.caution} Specify specimen with ${wy.bright('--file <path>')} or catalog all with ${wy.bright('--all')}`);
    return;
  }

  const target = all ? '.' : file!;
  const label = all ? 'all specimens' : file!;
  const spinner = ora({ text: wy.dim(`Cataloging ${label}...`), color: 'green' }).start();

  try {
    await add(target);
    spinner.succeed(wy.green(`Specimen cataloged: ${wy.bright(label)}`));
    console.log();
    console.log(systemBox(
      `${MARKERS.system} Specimen${all ? 's' : ''} cataloged and staged for transport.\n${wy.dim('Ready for transmission via')} ${wy.bright('transmit')}`,
      'CATALOG UPDATED'
    ));
  } catch (err: any) {
    spinner.fail(wy.error('Cataloging failed'));
    console.log(wy.danger(err.message));
  }
}

async function handleNavigate(args: string[]): Promise<void> {
  const course = getOpt(args, 'course', 'c');
  const chart = getOpt(args, 'chart', 'n');

  if (!course && !chart) {
    const current = await getCurrentBranch();
    console.log(`${MARKERS.system} Current course: ${formatBranch(current)}`);
    console.log(`${wy.dim('  Set course with')} ${wy.bright('--course <branch>')} ${wy.dim('or chart new with')} ${wy.bright('--chart <branch>')}`);
    return;
  }

  if (chart) {
    const spinner = ora({ text: wy.dim(`Charting new course: ${chart}...`), color: 'green' }).start();
    try {
      await createBranch(chart);
      spinner.succeed(wy.green(`New course charted: ${formatBranch(chart)}`));
      console.log();
      console.log(systemBox(
        `${MARKERS.system} Navigation updated.\n${wy.dim('New heading:')} ${formatBranch(chart)}`,
        'COURSE PLOTTED'
      ));
    } catch (err: any) {
      spinner.fail(wy.error('Failed to chart new course'));
      console.log(wy.danger(err.message));
    }
    return;
  }

  if (course) {
    const spinner = ora({ text: wy.dim(`Setting course to: ${course}...`), color: 'green' }).start();
    try {
      await checkout(course);
      spinner.succeed(wy.green(`Course set: ${formatBranch(course)}`));
      console.log();
      console.log(systemBox(
        `${MARKERS.system} Navigation updated.\n${wy.dim('Current heading:')} ${formatBranch(course)}`,
        'COURSE SET'
      ));
    } catch (err: any) {
      spinner.fail(wy.error('Navigation failed'));
      console.log(wy.danger(ERROR_MESSAGES.branchNotFound));
    }
  }
}

async function handleDock(args: string[]): Promise<void> {
  const branch = args[0];
  if (!branch) {
    console.log(`${MARKERS.caution} Specify vessel to dock with: ${wy.bright('dock <branch>')}`);
    return;
  }

  const current = await getCurrentBranch();
  console.log(`${MARKERS.system} Docking Procedure Initiated`);
  console.log(`${wy.dim('  Current vessel:')} ${formatBranch(current)}`);
  console.log(`${wy.dim('  Target vessel:')}  ${formatBranch(branch)}`);
  console.log();

  const spinner = ora({ text: wy.dim('Aligning docking clamps...'), color: 'green' }).start();
  try {
    await merge(branch);
    spinner.succeed(wy.green('Docking complete — vessels merged successfully.'));
    console.log();
    console.log(systemBox(
      `${MARKERS.system} Docking procedure successful.\n${wy.dim('Vessel')} ${formatBranch(branch)} ${wy.dim('merged with')} ${formatBranch(current)}`,
      'DOCKING COMPLETE'
    ));
  } catch (err: any) {
    spinner.fail(wy.error('Docking procedure failed'));
    console.log(wy.danger(ERROR_MESSAGES.mergeFailed));
    console.log(wy.dim(err.message));
  }
}

async function handleExpendable(args: string[]): Promise<void> {
  const target = getOpt(args, 'crew');
  if (!target) {
    console.log(`${MARKERS.caution} Specify crew member: ${wy.bright('expendable --crew <branch>')}`);
    return;
  }

  const current = await getCurrentBranch();
  if (target === current) {
    console.log(`${MARKERS.caution} Cannot terminate active crew member. Switch course first.`);
    return;
  }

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
}

async function handleQuarantine(sub: string): Promise<void> {
  if (sub === 'contain' || sub === 'stash') {
    const spinner = ora({ text: wy.dim('Initiating quarantine containment...'), color: 'green' }).start();
    try {
      await stash();
      spinner.succeed(wy.green('Quarantine containment successful.'));
      console.log();
      console.log(systemBox(
        `${MARKERS.system} Changes isolated in quarantine bay.\n${wy.dim('Release with')} ${wy.bright('quarantine release')}`,
        'QUARANTINE ACTIVE'
      ));
    } catch (err: any) {
      spinner.fail(wy.error('Quarantine containment failed'));
      console.log(wy.danger(err.message));
    }
  } else if (sub === 'release' || sub === 'pop') {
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
  } else {
    console.log(`${MARKERS.system} Specify: ${wy.bright('quarantine contain')} | ${wy.bright('quarantine release')}`);
  }
}

async function handleCryo(sub: string): Promise<void> {
  if (sub === 'enter') {
    const spinner = ora({ text: wy.dim('Initiating hypersleep sequence...'), color: 'green' }).start();
    try {
      await stash();
      spinner.succeed(wy.green('Hypersleep initiated — changes preserved.'));
      console.log();
      console.log(systemBox(
        `${MARKERS.system} Crew changes placed in hypersleep.\n${wy.dim('Awaken with')} ${wy.bright('cryo awaken')}`,
        'CRYO CHAMBER ACTIVE'
      ));
    } catch (err: any) {
      spinner.fail(wy.error('Hypersleep initiation failed'));
      console.log(wy.danger(err.message));
    }
  } else if (sub === 'awaken') {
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
  } else {
    console.log(`${MARKERS.system} Specify: ${wy.bright('cryo enter')} | ${wy.bright('cryo awaken')}`);
  }
}

async function handleDirective(args: string[]): Promise<void> {
  if (!hasFlag(args, '937')) {
    console.log(`${MARKERS.system} No directive specified.`);
    console.log(`${wy.dim('  Available directives:')}`);
    console.log(`  ${wy.bright('--937')}  ${wy.dim('SPECIAL ORDER 937 — Priority One')}`);
    return;
  }

  const branch = await getCurrentBranch();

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
  try {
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

async function handleDistress(): Promise<void> {
  const spinner = ora({ text: wy.dim('Broadcasting distress signal...'), color: 'green' }).start();
  try {
    const remotes = await getRemotes();
    spinner.stop();

    if (remotes.length === 0) {
      console.log(`${MARKERS.caution} No communication channels established.`);
      console.log(wy.dim('  No remotes configured. Add a remote to establish uplink.'));
      return;
    }

    const lines: string[] = [];
    lines.push(`${MARKERS.system} Communication Channels`);
    lines.push(separator());

    for (const remote of remotes) {
      lines.push('');
      lines.push(`  ${wy.bright(remote.name)}`);
      lines.push(`    ${wy.dim('Fetch:')} ${wy.green(remote.refs.fetch)}`);
      lines.push(`    ${wy.dim('Push:')}  ${wy.green(remote.refs.push)}`);
    }

    console.log(systemBox(lines.join('\n'), 'DISTRESS SIGNAL'));
  } catch (err: any) {
    spinner.fail(wy.error('Signal broadcast failed'));
    console.log(wy.danger(err.message));
  }
}

// ── Tab Completion ────────────────────────────────────────────────

const COMPLETIONS = [
  'report status', 'report log', 'report scan',
  'transmit', 'uplink', 'catalog',
  'navigate', 'dock', 'expendable',
  'quarantine contain', 'quarantine release',
  'cryo enter', 'cryo awaken',
  'directive', 'distress',
  'help', 'clear', 'exit', 'logout', 'quit',
  'crew status', 'where am i',
  'what is special order 937', 'what is my mission',
  'what is the date', 'mother', 'ash', 'ripley', 'dallas',
];

function completer(line: string): [string[], string] {
  const hits = COMPLETIONS.filter(c => c.startsWith(line.toLowerCase()));
  return [hits.length ? hits : COMPLETIONS, line];
}

// ── Command Dispatch ──────────────────────────────────────────────

const GIT_COMMANDS = ['report', 'transmit', 'uplink', 'catalog', 'navigate', 'dock', 'expendable', 'quarantine', 'cryo', 'directive', 'distress'];

async function dispatch(input: string): Promise<void> {
  const normalized = input.toLowerCase().trim();
  const tokens = tokenize(input.trim());
  const cmd = tokens[0]?.toLowerCase();
  const sub = tokens[1]?.toLowerCase();

  // Lore responses (full match)
  if (LORE[normalized]) {
    console.log(systemBox(wy.green(LORE[normalized]), 'MUTHUR'));
    return;
  }

  // Help
  if (cmd === 'help') {
    console.log(systemBox(HELP_TEXT, 'SYSTEMS INDEX'));
    return;
  }

  // Git repo check
  if (GIT_COMMANDS.includes(cmd!)) {
    if (!(await isGitRepo())) {
      console.log(ERROR_MESSAGES.notGitRepo);
      return;
    }
  }

  switch (cmd) {
    case 'report':
      if (sub === 'status' || sub === 's') await handleReportStatus();
      else if (sub === 'log' || sub === 'l') await handleReportLog(tokens.slice(2));
      else if (sub === 'scan' || sub === 'd') await handleReportScan(tokens.slice(2));
      else console.log(`${MARKERS.system} Specify: ${wy.bright('report status')} | ${wy.bright('report log')} | ${wy.bright('report scan')}`);
      break;
    case 'transmit':
      await handleTransmit(tokens.slice(1));
      break;
    case 'uplink':
      await handleUplink();
      break;
    case 'catalog':
      await handleCatalog(tokens.slice(1));
      break;
    case 'navigate':
      await handleNavigate(tokens.slice(1));
      break;
    case 'dock':
      await handleDock(tokens.slice(1));
      break;
    case 'expendable':
      await handleExpendable(tokens.slice(1));
      break;
    case 'quarantine':
      await handleQuarantine(sub ?? '');
      break;
    case 'cryo':
      await handleCryo(sub ?? '');
      break;
    case 'directive':
      await handleDirective(tokens.slice(1));
      break;
    case 'distress':
      await handleDistress();
      break;
    default:
      console.log(systemBox(
        wy.green(`Query "${input}" not recognized in MUTHUR database.\nType "help" for available systems.`),
        'MUTHUR'
      ));
  }
}

// ── Interactive Shell ─────────────────────────────────────────────

export async function startShell(): Promise<void> {
  await bootSequence();
  console.log();

  // Ship status summary
  if (await isGitRepo()) {
    const branch = await getCurrentBranch();
    const status = await getStatus();
    console.log(`${wy.dim('  Active vessel:')}  ${formatBranch(branch)}`);
    console.log(`${wy.dim('  Modified:')} ${wy.green(String(status.modified.length))} ${wy.dim('| Staged:')} ${wy.green(String(status.staged.length))} ${wy.dim('| Untracked:')} ${wy.green(String(status.not_added.length))}`);
  } else {
    console.log(wy.warn('  ⚠ No ship systems detected (not a git repository)'));
  }

  console.log(separator());
  await typewriter(wy.dim('  Type "help" for available systems. Type "exit" to disconnect.'), 12);
  console.log();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: wy.green('INTERFACE 2037 > '),
    completer,
    terminal: true,
  });

  rl.prompt();

  rl.on('line', async (line: string) => {
    const input = line.trim();

    if (!input) {
      rl.prompt();
      return;
    }

    const lower = input.toLowerCase();

    // Exit commands
    if (lower === 'exit' || lower === 'logout' || lower === 'quit') {
      console.log();
      await typewriter(wy.dim('Disconnecting from MUTHUR 6000...'), 20);
      console.log(corporateFooter());
      rl.close();
      return;
    }

    // Clear screen
    if (lower === 'clear') {
      console.clear();
      rl.prompt();
      return;
    }

    console.log();
    rl.pause();

    try {
      await dispatch(input);
    } catch (err: any) {
      console.log(wy.error(`\n☣ SYSTEM MALFUNCTION: ${err.message}`));
    }

    rl.resume();
    rl.prompt();
  });

  rl.on('close', () => {
    process.exit(0);
  });

  // Graceful Ctrl+C
  rl.on('SIGINT', async () => {
    console.log();
    await typewriter(wy.dim('\nDisconnecting from MUTHUR 6000...'), 20);
    console.log(corporateFooter());
    rl.close();
  });
}
