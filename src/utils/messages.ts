import { wy, MARKERS } from '../theme.js';

// ── Lore-Accurate System Messages ──────────────────────────────────

export const BOOT_MESSAGES = [
  'Initializing MUTHUR 6000 mainframe...',
  'Loading Weyland-Yutani corporate protocols...',
  'Establishing uplink to corporate network...',
  'Running hull integrity diagnostics...',
  'Crew manifest loaded.',
  'Navigation systems online.',
  'Life support systems nominal.',
  'Hyperdrive systems standing by.',
  'All systems operational.',
];

export const STATUS_LABELS: Record<string, string> = {
  staged: `${wy.bright('▪ CARGO MANIFEST')} ${wy.dim('(staged for transport)')}`,
  modified: `${wy.warn('▪ HULL BREACH DETECTED')} ${wy.dim('(modified files)')}`,
  untracked: `${wy.danger('▪ UNKNOWN LIFEFORM')} ${wy.dim('(untracked files)')}`,
  clean: `${wy.success('▪ ALL SYSTEMS NOMINAL')} ${wy.dim('(working tree clean)')}`,
};

export const ERROR_MESSAGES: Record<string, string> = {
  notGitRepo: [
    `${MARKERS.caution} No ship systems detected.`,
    `${wy.dim('  Current location is not a registered vessel (git repository).')}`,
    `${wy.dim('  Run')} ${wy.bright('git init')} ${wy.dim('to initialize ship systems.')}`,
  ].join('\n'),
  pushFailed: `${MARKERS.caution} Uplink transmission failed. Check network connection to corporate mainframe.`,
  pullFailed: `${MARKERS.caution} Failed to download directives from corporate mainframe.`,
  mergeFailed: `${MARKERS.biohazard} Docking procedure failed. Resolve hull integrity conflicts before proceeding.`,
  branchNotFound: `${MARKERS.caution} Navigation course not found in star charts.`,
  branchDeleteFailed: `${MARKERS.caution} Unable to terminate crew member. Branch may not be fully merged.`,
  stashEmpty: `${MARKERS.system} Quarantine bay is empty. No specimens in isolation.`,
  nothingToCommit: `${MARKERS.system} No cargo to transmit. All specimens already cataloged.`,
  generic: `${MARKERS.caution} System malfunction. Check MUTHUR diagnostics.`,
};

export const CONFIRM_MESSAGES: Record<string, string> = {
  expendable: `${MARKERS.directive} SPECIAL ORDER — CREW EXPENDABLE\n${wy.warn('  Type')} ${wy.bold('CONFIRM: CREW EXPENDABLE')} ${wy.warn('to proceed:')}`,
  directive937: `${MARKERS.directive} SPECIAL ORDER 937\n${wy.danger('  Priority One — All other priorities rescinded.')}\n${wy.warn('  Type')} ${wy.bold('CONFIRM: ORDER 937')} ${wy.warn('to proceed:')}`,
};

export function transmissionHeader(type: string): string {
  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
  return [
    wy.separator('─'.repeat(50)),
    `${wy.dim('TRANSMISSION TYPE:')} ${wy.bright(type)}`,
    `${wy.dim('TIMESTAMP:')}        ${wy.green(timestamp)}`,
    `${wy.dim('ORIGIN:')}           ${wy.green('USCSS NOSTROMO')}`,
    `${wy.dim('DESTINATION:')}      ${wy.green('WEYLAND-YUTANI HQ')}`,
    wy.separator('─'.repeat(50)),
  ].join('\n');
}

export function formatBranch(name: string): string {
  return wy.bright(`[${name}]`);
}
