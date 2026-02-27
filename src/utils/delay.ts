// ── Delay & Typewriter Utilities ─────────────────────────────────

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function typewriter(text: string, charDelay = 20): Promise<void> {
  for (const char of text) {
    process.stdout.write(char);
    await sleep(charDelay);
  }
  process.stdout.write('\n');
}

export async function slowPrint(lines: string[], lineDelay = 100): Promise<void> {
  for (const line of lines) {
    console.log(line);
    await sleep(lineDelay);
  }
}
