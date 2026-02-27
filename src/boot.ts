import ora from 'ora';
import { wy, generateBanner, corporateHeader } from './theme.js';
import { sleep, typewriter, slowPrint } from './utils/delay.js';
import { BOOT_MESSAGES } from './utils/messages.js';

export async function bootSequence(): Promise<void> {
  console.clear();

  // Display banner
  const banner = await generateBanner();
  console.log(wy.bright(banner));
  console.log();

  // Corporate header
  console.log(corporateHeader());
  console.log();

  // Boot messages with spinner
  const spinner = ora({
    color: 'green',
    spinner: 'dots',
  });

  for (const msg of BOOT_MESSAGES) {
    spinner.start(wy.dim(msg));
    await sleep(300 + Math.random() * 200);
    spinner.succeed(wy.green(msg));
  }

  console.log();
  await typewriter(wy.bold('MUTHUR 6000 ONLINE — AWAITING DIRECTIVE'), 30);
  console.log();
}

export async function quickBoot(): Promise<void> {
  const banner = await generateBanner();
  console.log(wy.bright(banner));
  console.log(corporateHeader());
  console.log();
}
