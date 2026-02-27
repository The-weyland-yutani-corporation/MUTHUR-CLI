# MUTHUR-CLI — Copilot Instructions

> **CLASSIFIED — WEYLAND-YUTANI CORPORATION**
> Property of Weyland-Yutani Corp. Unauthorized disclosure is a Level 3 infraction.

---

## Project Identity

**MUTHUR-CLI** is a TypeScript CLI tool that wraps standard Git commands in Weyland-Yutani Corporation terminology from the *Alien* franchise. The tool is named after **MU-TH-UR 6000** (commonly called "Mother"), the mainframe computer aboard the USCSS Nostromo.

This is not a joke project or a novelty skin. It is a fully functional Git interface published as an npm package (`muthur-cli`). Every piece of user-facing text — help descriptions, output messages, error handling, confirmations — must read as authentic Weyland-Yutani corporate systems output from the year 2122.

**Organization:** Weyland-Yutani Corporation ("The Company", "The Corp")
**Tagline:** "Building Better Worlds"
**Ship:** USCSS Nostromo (commercial towing vehicle, registration 180286)
**Mainframe:** MUTHUR 6000 (MU-TH-UR), Interface 2037

---

## Lore Bible — Canon Rules

### Voice & Tone

MUTHUR speaks in **terse, clinical, corporate mainframe language**. Think 1970s–80s sci-fi terminal interfaces: monochrome green CRT, uppercase system designations, dry procedural phrasing.

**DO:**
- Use clipped, procedural sentences: "Transmission complete.", "All systems nominal.", "Quarantine containment initiated."
- Use passive/impersonal voice: "Hull breach detected." not "You have modified files."
- Use ship/corporate metaphors consistently (see vocabulary below)
- Use uppercase for system designations: `MUTHUR 6000`, `WEYLAND-YUTANI`, `SPECIAL ORDER 937`
- Refer to the user implicitly as crew operating the mainframe — never "you" in casual tone
- Keep messages under 2 lines when possible; MUTHUR is not verbose

**DO NOT:**
- Use emoji anywhere in user-facing output (system markers like `▶ ⚠ ☣ ◆ ◈` are fine — they are terminal glyphs)
- Use casual language, slang, or modern developer jargon ("awesome", "cool", "oops", "whoops", "hey")
- Use exclamation marks in system output (MUTHUR is clinical, never excitable)
- Reference real-world Git terminology in user-facing messages (say "transmit" not "push", say "bioscan" not "diff")
- Break the fourth wall — MUTHUR never acknowledges it is a Git wrapper
- Use humor or personality. MUTHUR is a machine. Cold. Procedural. Corporate.

### Canon Terminology

When writing user-facing text (descriptions, messages, errors, help), use **only** these W-Y terms:

| Git Concept | MUTHUR Term | Context |
|---|---|---|
| Repository | Vessel / Ship systems | "No ship systems detected." |
| Branch | Course / Heading / Crew member | Navigation metaphor |
| Checkout | Set course / Navigate | "Setting course to [branch]" |
| Create branch | Chart new course | "Charting new course: [branch]" |
| Commit | Encode payload / Log entry | "Payload encoded — commit abc1234" |
| Push | Transmit / Uplink | "Transmitting to corporate mainframe..." |
| Pull | Downlink / Receive directives | "Receiving corporate directives..." |
| Merge | Dock / Docking procedure | "Aligning docking clamps..." |
| Diff | Bioscan / Scan | "Running bioscan..." |
| Status | Diagnostic / Ship diagnostic | "Running ship diagnostics..." |
| Log | Flight recorder / Mission log | "Accessing flight recorder..." |
| Add (stage) | Catalog / Catalog specimen | "Specimen cataloged for transport." |
| Stash | Quarantine / Hypersleep (cryo) | "Quarantine containment initiated." |
| Stash pop | Release / Awaken | "Released from quarantine." |
| Delete branch | Terminate crew member | "Crew member [branch] terminated." |
| Remote | Communication channel | "Broadcasting distress signal..." |
| Staged files | Cargo manifest | "Cargo manifest updated." |
| Modified files | Hull breach | "Hull breach detected." |
| Untracked files | Unknown lifeform | "Unknown lifeform detected." |
| Clean working tree | All systems nominal | "All systems nominal." |
| Conflicts | Hull integrity conflicts | "Resolve hull integrity conflicts." |
| Error | System malfunction | "System malfunction. Check MUTHUR diagnostics." |

### Character References

If any interactive text references franchise characters, use only canon information:

- **MUTHUR (MU-TH-UR 6000):** The ship's mainframe. Clinical. Follows corporate directives without emotion. Responds to crew queries. Prioritizes Weyland-Yutani orders above crew safety.
- **Ash:** Science Officer. "Unavailable." (Do not elaborate on his nature — keep it ambiguous and unsettling.)
- **Ripley (Ellen Ripley):** Warrant Officer. Status: ACTIVE.
- **Dallas:** Captain of the Nostromo.
- **The Company:** Weyland-Yutani Corporation. Always referred to with reverence in system text. "Property of Weyland-Yutani Corp."
- **Special Order 937:** "Ensure return of organism for analysis. All other priorities rescinded. Crew expendable." — This is verbatim canon.
- **Xenomorph:** Never name it casually. Refer to it as "the organism", "the specimen", or flag it as classified.

---

## Visual Theme — Retro Green CRT

All terminal output must follow the phosphor green CRT aesthetic from the MUTHUR terminal scenes in *Alien* (1979).

### Color Palette (via `chalk`)

Use the `wy` object from `src/theme.ts` — never use raw chalk colors directly:

```typescript
import { wy } from '../theme.js';

wy.green(text)    // Standard green text
wy.bright(text)   // Bright/highlighted green
wy.dim(text)      // Dim green (labels, metadata)
wy.bold(text)     // Bold bright green (headers, emphasis)
wy.warn(text)     // Yellow (caution states)
wy.danger(text)   // Red (biohazard/critical)
wy.error(text)    // Bold red (errors)
wy.separator(text)// Dim green (lines, borders)
```

### System Markers

Prefix output with markers from `MARKERS` in `src/theme.ts`:

```
▶ MUTHUR 6000:     — Standard system output
⚠ CAUTION:         — Warning state
☣ BIOHAZARD:       — Critical/dangerous operation
◆ WEYLAND-YUTANI:  — Corporate notices
◈ DIRECTIVE:       — Special orders
```

### Box Styles

Use the box functions from `src/theme.ts`:

- `systemBox(content, title)` — Green double-border. Standard output panels.
- `warningBox(content, title)` — Yellow bold-border. Caution states.
- `dangerBox(content, title)` — Red bold-border with ☣ title decoration. Destructive/critical operations.

### Typewriter Effect

For dramatic moments (boot sequence, directive reveals, confirmations), use `typewriter()` from `src/utils/delay.ts` to print character-by-character.

### Corporate Header/Footer

Major command outputs may include `corporateHeader()` / `corporateFooter()` from `src/theme.ts` for the full terminal frame.

---

## Architecture

### Tech Stack

- **Language:** TypeScript (ESM, `"type": "module"`)
- **CLI framework:** `commander`
- **Git backend:** `simple-git` (cross-platform, no shell spawning)
- **Styling:** `chalk` (colors), `boxen` (boxes), `figlet` (ASCII banner), `ora` (spinners)
- **Build:** `tsc` → `dist/`, shebang entry point
- **Package:** npm-publishable with `bin.muthur` entry

### File Structure

```
src/
├── index.ts              # Entry point — commander setup, command registration
├── theme.ts              # Color palette (wy), box styles, banner, header/footer
├── boot.ts               # Animated MUTHUR 6000 boot sequence
├── git.ts                # simple-git wrapper — all Git operations as async functions
├── commands/
│   ├── report.ts         # report status|log|scan — diagnostics
│   ├── transmit.ts       # commit + push — uplink transmission
│   ├── uplink.ts         # pull — corporate downlink
│   ├── catalog.ts        # git add — specimen cataloging
│   ├── navigate.ts       # checkout / branch — navigation
│   ├── dock.ts           # merge — docking procedure
│   ├── expendable.ts     # branch delete — crew termination
│   ├── quarantine.ts     # stash — quarantine containment
│   ├── cryo.ts           # stash (alt) — hypersleep
│   ├── directive.ts      # special order 937 — corporate override
│   ├── distress.ts       # remote -v — communication channels
│   └── interface.ts      # interactive MUTHUR terminal (readline)
└── utils/
    ├── delay.ts          # sleep(), typewriter(), slowPrint()
    └── messages.ts       # Lore messages, status labels, error strings, formatters
```

### Adding a New Command

1. Create `src/commands/<name>.ts`
2. Export a `register<Name>(program: Command)` function
3. Inside, use `program.command(...)` or `program.command(...).command(...)` for subcommands
4. Always check `await isGitRepo()` first — show `ERROR_MESSAGES.notGitRepo` if false
5. Use `ora` spinner with `color: 'green'` for async operations
6. Wrap output in `systemBox()` / `warningBox()` / `dangerBox()` as appropriate
7. Register in `src/index.ts` by importing and calling `register<Name>(program)`
8. All `.description()` text must be in-universe (no Git jargon)

### Coding Conventions

- **Imports:** Use `.js` extensions in import paths (required for ESM with Node16 module resolution)
- **Git operations:** Always go through `src/git.ts` — never import `simple-git` directly in commands
- **Colors:** Always use the `wy` object — never use raw `chalk.green()` etc. in commands
- **Errors:** Catch Git errors and re-present them using themed messages from `src/utils/messages.ts`
- **Async:** All command actions are `async` — use `await` for Git operations and spinners
- **No console.log in git.ts:** The git layer returns data; the command layer formats and prints

---

## Error Handling Patterns

Git errors must be intercepted and re-themed. Never let raw Git error messages reach the user.

```typescript
// ✅ Correct
try {
  await push();
  spinner.succeed(wy.green('Transmission complete.'));
} catch (err: any) {
  spinner.fail(wy.error('Uplink transmission failed'));
  console.log(wy.danger(ERROR_MESSAGES.pushFailed));
}

// ❌ Wrong — raw Git error exposed
try {
  await push();
} catch (err) {
  console.error(err); // Never do this
}
```

Standard error vocabulary:
- Push failure → "Uplink transmission failed. Check network connection to corporate mainframe."
- Pull failure → "Failed to download directives from corporate mainframe."
- Merge conflict → "Docking procedure failed. Resolve hull integrity conflicts."
- Branch not found → "Navigation course not found in star charts."
- Not a git repo → "No ship systems detected. Current location is not a registered vessel."
- Nothing to commit → "No cargo to transmit. All specimens already cataloged."
- Stash empty → "Quarantine bay is empty. No specimens in isolation."

---

## Destructive Operation Patterns

Any command that deletes data or is irreversible must:

1. Display a `dangerBox()` with full context of what will be destroyed
2. Use `typewriter()` to slowly reveal the confirmation prompt
3. Require an exact typed confirmation string (e.g., `CONFIRM: CREW EXPENDABLE`)
4. If confirmation does not match, cancel with a system message — never proceed silently

Current confirmation strings:
- Branch deletion: `CONFIRM: CREW EXPENDABLE`
- Directive 937: `CONFIRM: ORDER 937`

---

## Commit Messages

When generating commit messages for this repository, use conventional commits with a corporate flavor:

```
feat: add quarantine bay purge command
fix: resolve hull breach in transmit uplink sequence
docs: update crew operations manual (README)
refactor: optimize MUTHUR boot diagnostics sequence
chore: update corporate firmware dependencies
```

---

## What Copilot Must Never Do

1. **Never use standard Git terminology** in user-facing strings — always translate to W-Y vocabulary
2. **Never use casual tone** — MUTHUR is a corporate mainframe, not a chatbot
3. **Never add emoji** to output — only system marker glyphs (▶ ⚠ ☣ ◆ ◈)
4. **Never expose raw Git errors** — always intercept and re-theme
5. **Never break the fourth wall** — the CLI does not acknowledge it is "wrapping Git"
6. **Never reference modern tech culture** — no memes, no dev humor, no pop culture outside the Alien franchise
7. **Never skip confirmation** on destructive operations
8. **Never import chalk directly** in command files — use the `wy` object from theme.ts
9. **Never import simple-git directly** in command files — use the functions from git.ts
10. **Never use colors outside the green CRT palette** unless for warnings (yellow) or critical (red)
