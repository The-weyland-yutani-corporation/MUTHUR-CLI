#!/usr/bin/env node

import { Command } from "commander";
import { wy, corporateFooter } from "./theme.js";
import { bootSequence, quickBoot } from "./boot.js";
import { startShell } from "./shell.js";
import { registerReport } from "./commands/report.js";
import { registerTransmit } from "./commands/transmit.js";
import { registerUplink } from "./commands/uplink.js";
import { registerCatalog } from "./commands/catalog.js";
import { registerNavigate } from "./commands/navigate.js";
import { registerDock } from "./commands/dock.js";
import { registerExpendable } from "./commands/expendable.js";
import { registerQuarantine } from "./commands/quarantine.js";
import { registerCryo } from "./commands/cryo.js";
import { registerDirective } from "./commands/directive.js";
import { registerDistress } from "./commands/distress.js";
import { registerInterface } from "./commands/interface.js";

const program = new Command();

program
  .name("muthur")
  .description(
    wy.dim(
      'MUTHUR 6000 — Weyland-Yutani Corporate Git Interface\n  "Building Better Worlds"',
    ),
  )
  .version("0.1.0", "-v, --version", "Display MUTHUR firmware version")
  .addHelpText("after", `\n${corporateFooter()}`);

// ── Boot Command ───────────────────────────────────────────────────
program
  .command("boot")
  .description("Initialize MUTHUR 6000 mainframe — full system startup")
  .action(async () => {
    await bootSequence();
  });

// ── Register All Commands ──────────────────────────────────────────
registerReport(program);
registerTransmit(program);
registerUplink(program);
registerCatalog(program);
registerNavigate(program);
registerDock(program);
registerExpendable(program);
registerQuarantine(program);
registerCryo(program);
registerDirective(program);
registerDistress(program);
registerInterface(program);

// ── Parse & Execute ────────────────────────────────────────────────
// No subcommand — launch interactive shell
const args = process.argv.slice(2);
if (args.length === 0) {
  startShell();
} else {
  program.exitOverride();

  program.parseAsync(process.argv).catch((err) => {
    // Commander throws on --help / --version with exitOverride enabled
    if (err?.code === 'commander.helpDisplayed' || err?.code === 'commander.help' || err?.code === 'commander.version') {
      process.exit(0);
    }
    // Unknown or missing command — show help and exit cleanly
    if (err?.code === 'commander.missingArgument' || err?.code === 'commander.unknownCommand') {
      program.outputHelp();
      process.exit(0);
    }
    console.error(wy.error(`\n☣ SYSTEM MALFUNCTION: ${err.message}`));
    process.exit(1);
  });
}
