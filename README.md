# Error Sound — Faaaaaah 🔊

Plays a **"Faaaaaah"** sound the moment any terminal command or build task exits with an error. Works across every folder open in VS Code.

---

## Features

| | |
|---|---|
| 💻 | **Terminal errors** — Plays instantly when any terminal command exits with a non-zero code (e.g. `python script.py`, `gcc main.c`, `npm run build`). |
| 🔨 | **VS Code tasks** — Also triggers when a configured build/task fails. |
| 🌍 | **Always on** — Active across all open workspace folders, no setup needed. |
| ⚡ | **Instant playback** — Uses a persistent background player pre-loaded at startup — zero delay. |
| 🔇 | **Toggleable** — Disable via `errorSound.enabled` in Settings. |

---

## How It Works

1. The extension activates silently on VS Code startup.
2. A background audio player is pre-loaded with `media/faaaaaah.mp3`.
3. Every time a terminal command or task exits with an error code, the sound plays instantly.

---

## Settings

| Setting | Default | Description |
|---|---|---|
| `errorSound.enabled` | `true` | Enable or disable the sound. |

---

## Extension Settings

| Setting | Type | Default | Description |
|---|---|---|---|
| `errorSound.enabled` | `boolean` | `true` | Enable or disable the error sound effect. |
| `errorSound.cooldownMs` | `number` | `5000` | Minimum cooldown (ms) between consecutive sounds. |

Access these via **Settings → search for "Error Sound"**.

---

## Installation & Testing (Local Development)

### Prerequisites

- Node.js (v18+)
- Visual Studio Code (v1.85+)

### Steps

```bash
# 1. Clone / open the extension folder
cd error-sound-faaaaaah

# 2. Install dependencies
npm install

# 3. Compile TypeScript
npm run compile

# 4. Open the folder in VS Code
code .
```

Press **F5** to launch the Extension Development Host.  
Open any file that has TypeScript / JavaScript errors.  
Listen for the **"Faaaaaah"** sound! 🎉

---

## Replacing the Sound File

The extension ships with a placeholder MP3. **Replace `media/faaaaaah.mp3`** with your own
short audio clip (1–2 seconds recommended).

> **Tip:** Free sound effects are available at [freesound.org](https://freesound.org) and
> [zapsplat.com](https://www.zapsplat.com).

---

## Packaging for Marketplace

```bash
# Install vsce globally
npm install -g @vscode/vsce

# Package the extension
vsce package

# This produces a .vsix file you can install via:
code --install-extension error-sound-faaaaaah-1.0.0.vsix
```

---

## Project Structure

```
error-sound-faaaaaah/
├── .vscode/
│   ├── launch.json       # F5 debug config
│   └── tasks.json        # tsc watch task
├── media/
│   └── faaaaaah.mp3      # ← Replace with your sound file!
├── src/
│   └── extension.ts      # All extension logic
├── .vscodeignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## License

MIT
