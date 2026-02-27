# MUTHUR 6000

### Weyland-Yutani Corporation — Corporate Git Interface

> *"Building Better Worlds"*

```
███╗   ███╗██╗   ██╗████████╗██╗  ██╗██╗   ██╗██████╗      ██████╗  ██████╗  ██████╗  ██████╗
████╗ ████║██║   ██║╚══██╔══╝██║  ██║██║   ██║██╔══██╗    ██╔════╝ ██╔═████╗██╔═████╗██╔═████╗
██╔████╔██║██║   ██║   ██║   ███████║██║   ██║██████╔╝    ███████╗ ██║██╔██║██║██╔██║██║██╔██║
██║╚██╔╝██║██║   ██║   ██║   ██╔══██║██║   ██║██╔══██╗    ██╔═══██╗████╔╝██║████╔╝██║████╔╝██║
██║ ╚═╝ ██║╚██████╔╝   ██║   ██║  ██║╚██████╔╝██║  ██║    ╚██████╔╝╚██████╔╝╚██████╔╝╚██████╔╝
╚═╝     ╚═╝ ╚═════╝    ╚═╝   ╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝     ╚═════╝  ╚═════╝  ╚═════╝  ╚═════╝
```

**MUTHUR 6000** is a corporate-grade Git wrapper that replaces standard Git commands with Weyland-Yutani corporate terminal operations. All output is rendered in retro green phosphor CRT styling, true to the MUTHUR mainframe interface aboard the USCSS Nostromo.

> **NOTICE:** This software is the exclusive property of the Weyland-Yutani Corporation. Unauthorized access or distribution constitutes a Level 3 infraction under corporate code §7.12.

---

## Installation

```bash
npm install -g muthur-cli
```

Or run directly:

```bash
npx muthur-cli
```

---

## Command Reference

### 🟢 System Operations

| Command | Git Equivalent | Description |
|---|---|---|
| `muthur boot` | — | Initialize MUTHUR 6000 mainframe startup sequence |
| `muthur interface` | — | Access direct MUTHUR terminal interface (interactive mode) |

### 🟢 Diagnostics & Reporting

| Command | Git Equivalent | Description |
|---|---|---|
| `muthur report status` | `git status` | Run ship diagnostic report |
| `muthur report log` | `git log` | Access flight recorder data |
| `muthur report scan` | `git diff` | Run bioscan analysis |
| `muthur report scan --staged` | `git diff --cached` | Scan staged specimens only |

### 🟢 Specimen Handling

| Command | Git Equivalent | Description |
|---|---|---|
| `muthur catalog --file <path>` | `git add <path>` | Catalog specific specimen for transport |
| `muthur catalog --all` | `git add .` | Catalog all specimens in current sector |

### 🟢 Transmissions

| Command | Git Equivalent | Description |
|---|---|---|
| `muthur transmit -m "message"` | `git commit + git push` | Transmit payload to corporate mainframe |
| `muthur transmit -m "msg" --local` | `git commit` | Stage transmission locally only (no push) |
| `muthur uplink` | `git pull` | Download directives from corporate mainframe |
| `muthur distress` | `git remote -v` | Broadcast distress signal (show remotes) |

### 🟢 Navigation

| Command | Git Equivalent | Description |
|---|---|---|
| `muthur navigate --course <branch>` | `git checkout <branch>` | Set navigation course to existing destination |
| `muthur navigate --chart <branch>` | `git checkout -b <branch>` | Chart new navigation course |
| `muthur dock <branch>` | `git merge <branch>` | Initiate docking procedure with another vessel |

### 🟢 Crew Management

| Command | Git Equivalent | Description |
|---|---|---|
| `muthur expendable --crew <branch>` | `git branch -d <branch>` | Terminate crew member (delete branch) |

### 🟢 Containment & Hypersleep

| Command | Git Equivalent | Description |
|---|---|---|
| `muthur quarantine contain` | `git stash` | Isolate contaminated changes |
| `muthur quarantine release` | `git stash pop` | Release from quarantine |
| `muthur cryo enter` | `git stash` | Enter hypersleep |
| `muthur cryo awaken` | `git stash pop` | Awaken from hypersleep |

### 🔴 Corporate Directives

| Command | Description |
|---|---|
| `muthur directive --937` | **SPECIAL ORDER 937** — Priority One. Lock branch for corporate review. |

---

## Theme

All output renders in **retro green phosphor CRT** styling:

- Bright green text on black background
- Double-bordered system panels
- ASCII art MUTHUR 6000 banner
- Animated boot sequence with system diagnostics
- Lore-accurate system markers (`▶ MUTHUR 6000:`, `⚠ CAUTION:`, `☣ BIOHAZARD:`)
- Typewriter-style text reveal for dramatic moments
- Destructive operations require typed confirmation (`CONFIRM: CREW EXPENDABLE`)

---

## Interactive Terminal

Access the MUTHUR direct interface for an immersive experience:

```bash
muthur interface
```

Type queries like:
- `help` — List available systems
- `crew status` — Check crew manifest
- `what is special order 937` — Access classified directives
- `where am i` — Current mission status
- `exit` — Disconnect from MUTHUR

---

## Development

```bash
# Clone the repository
git clone https://github.com/The-Nostromo/MUTHUR-CLI.git
cd MUTHUR-CLI

# Install dependencies
npm install

# Build
npm run build

# Run locally
npm run dev -- report status

# Link for global testing
npm link
muthur report status
```

---

## License

Property of Weyland-Yutani Corporation.

*All corporate assets, intellectual property, and subsidiary holdings are protected under interstellar commerce regulations. Unauthorized reproduction or distribution will be prosecuted to the fullest extent of corporate law.*

> *"Crew expendable."*

---

<p align="center">
  <strong>WEYLAND-YUTANI CORPORATION</strong><br>
  <em>"Building Better Worlds"</em><br>
  Est. 2099
</p>
