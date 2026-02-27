import chalk from 'chalk';
import boxen from 'boxen';
import figlet from 'figlet';

// ── MUTHUR 6000 Color Palette ──────────────────────────────────────
// Retro green phosphor CRT aesthetic
export const wy = {
  // Primary green tones
  green: chalk.green,
  bright: chalk.greenBright,
  dim: chalk.dim.green,
  bold: chalk.bold.greenBright,
  
  // Accent colors
  warn: chalk.yellow,
  danger: chalk.redBright,
  muted: chalk.gray,
  
  // Semantic
  header: chalk.bold.greenBright,
  label: chalk.green,
  value: chalk.greenBright,
  separator: chalk.dim.green,
  error: chalk.bold.redBright,
  success: chalk.greenBright,
};

// ── System Markers ─────────────────────────────────────────────────
export const MARKERS = {
  system: wy.bold('▶ MUTHUR 6000:'),
  caution: wy.warn('⚠ CAUTION:'),
  biohazard: wy.danger('☣ BIOHAZARD:'),
  corporate: wy.dim('◆ WEYLAND-YUTANI:'),
  directive: wy.bold('◈ DIRECTIVE:'),
  prompt: wy.green('INTERFACE 2037 >'),
};

// ── Box Styles ─────────────────────────────────────────────────────
export function systemBox(content: string, title?: string): string {
  return boxen(content, {
    padding: 1,
    margin: { top: 0, bottom: 1, left: 0, right: 0 },
    borderStyle: 'double',
    borderColor: 'green',
    title: title ? ` ${title} ` : undefined,
    titleAlignment: 'center',
  });
}

export function warningBox(content: string, title?: string): string {
  return boxen(content, {
    padding: 1,
    margin: { top: 0, bottom: 1, left: 0, right: 0 },
    borderStyle: 'bold',
    borderColor: 'yellow',
    title: title ? ` ${title} ` : undefined,
    titleAlignment: 'center',
  });
}

export function dangerBox(content: string, title?: string): string {
  return boxen(content, {
    padding: 1,
    margin: { top: 0, bottom: 1, left: 0, right: 0 },
    borderStyle: 'bold',
    borderColor: 'red',
    title: title ? ` ☣ ${title} ☣ ` : undefined,
    titleAlignment: 'center',
  });
}

// ── ASCII Banner ───────────────────────────────────────────────────
export function generateBanner(): Promise<string> {
  return new Promise((resolve, reject) => {
    figlet.text('MUTHUR  6000', { font: 'ANSI Shadow' }, (err, data) => {
      if (err) {
        // Fallback banner
        resolve(FALLBACK_BANNER);
        return;
      }
      resolve(wy.bright(data ?? FALLBACK_BANNER));
    });
  });
}

const FALLBACK_BANNER = `
███╗   ███╗██╗   ██╗████████╗██╗  ██╗██╗   ██╗██████╗      ██████╗  ██████╗  ██████╗  ██████╗
████╗ ████║██║   ██║╚══██╔══╝██║  ██║██║   ██║██╔══██╗    ██╔════╝ ██╔═████╗██╔═████╗██╔═████╗
██╔████╔██║██║   ██║   ██║   ███████║██║   ██║██████╔╝    ███████╗ ██║██╔██║██║██╔██║██║██╔██║
██║╚██╔╝██║██║   ██║   ██║   ██╔══██║██║   ██║██╔══██╗    ██╔═══██╗████╔╝██║████╔╝██║████╔╝██║
██║ ╚═╝ ██║╚██████╔╝   ██║   ██║  ██║╚██████╔╝██║  ██║    ╚██████╔╝╚██████╔╝╚██████╔╝╚██████╔╝
╚═╝     ╚═╝ ╚═════╝    ╚═╝   ╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝     ╚═════╝  ╚═════╝  ╚═════╝  ╚═════╝`;

// ── Corporate Header / Footer ──────────────────────────────────────
export function corporateHeader(): string {
  const line = wy.separator('═'.repeat(60));
  return [
    line,
    wy.dim('  WEYLAND-YUTANI CORPORATION'),
    wy.dim('  "Building Better Worlds"'),
    wy.dim('  MUTHUR 6000 Mainframe — Interface 2037'),
    line,
  ].join('\n');
}

export function corporateFooter(): string {
  const line = wy.separator('═'.repeat(60));
  return [
    line,
    wy.dim('  Property of Weyland-Yutani Corp. All rights reserved.'),
    wy.dim('  Unauthorized access is a Level 3 infraction.'),
    line,
  ].join('\n');
}

// ── Separator ──────────────────────────────────────────────────────
export function separator(char = '─', length = 50): string {
  return wy.separator(char.repeat(length));
}
