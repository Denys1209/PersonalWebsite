# PersonalWebsite — Dual-Mode TUI & Interactive Terminal Portfolio

[![Deploy to GitHub Pages](https://github.com/Denys1209/PersonalWebsite/actions/workflows/deploy.yml/badge.svg)](https://github.com/Denys1209/PersonalWebsite/actions/workflows/deploy.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Zero Framework](https://img.shields.io/badge/Runtime-Zero%20Framework-3fb950)

A zero-framework personal portfolio for **Denys Ilchenko** built with **TypeScript + Vite**, combining a **Modern TUI / Neovim-inspired Normal View** with an **interactive Linux-style Terminal View** — both powered by the same compile-time virtual filesystem (`src/content/**/*.md`).

**Live Site:** [denys1209.github.io/PersonalWebsite](https://denys1209.github.io/PersonalWebsite/)

---

## Screenshots

### Home — Neofetch Hero & Action Bar (`#/`)
![Home Neofetch Hero](docs/screenshots/home.png)

*2-column TUI hero (`guest@denys:~$ whoami`, ASCII banner, direct CTA chips for Projects, CV download, Email, Terminal, and GitHub, plus a `denys@ireland` system-spec card) above the full bio and pill-styled technical skills.*

### Projects — Balanced TUI Bento Grid (`#/projects`)
![Projects Bento Grid](docs/screenshots/projects.png)

*8 documented projects auto-discovered from `src/content/projects/`, featuring stack tags, auto-extracted summaries, line counts, and direct links to source repositories.*

### Project README — Recruiter Summary, Mermaid Diagrams & Code Highlighting (`#/projects/ai-chat`)
![Project README View](docs/screenshots/project-readme.png)

*Every project page includes a 3-line plain-English recruiter overview, a top-right `[↗] GitHub` link, lazy-loaded dark-TUI Mermaid diagrams, zero-dependency syntax highlighting with `[copy]` headers, native `<dialog>` click-to-zoom image lightboxes, and a sticky scroll `%` statusbar.*

### Interactive Terminal View (`>_ terminal`)
![Interactive Terminal View](docs/screenshots/terminal.png)

*Switch anytime via the navbar toggle or backtick (`` ` ``) key. Includes `whoami`, clickable color-coded `ls`, aligned `help`, `Tab` autocomplete, `↑`/`↓` command history, and `~` home-path expansion.*

---

## Key Features

- **Dual-Mode Interface (Shared State & Routing):** Switch seamlessly between **Normal View** and **Terminal View** while preserving the current URL hash (`#/projects/...`) and saving mode preference in `localStorage`.
- **Compile-Time Virtual Filesystem (`VirtualFS`):** Automatically indexes every Markdown file under `src/content/**/*.md` via Vite's `import.meta.glob` (`?raw`, `eager: true`) with POSIX-style path resolution (`..`, `.`, `~`, `~/...`).
- **Modern TUI / Neovim Aesthetic:** Layered dark console palette (`#0d1117` / `#12171f` / `#161b22`), **JetBrains Mono** typography, `72ch` prose measure, tmux-style navbar with keyboard shortcuts (`1` Home, `2` Projects, `3` CV, `` ` `` Toggle View), and a sticky Neovim statusline with live scroll `%` and `[↑ top]`.
- **Fast Initial Load (Lazy Mermaid):** Mermaid is dynamically imported (`import("mermaid")`) only on pages containing diagrams, custom-themed with `theme: "base"` to match the dark TUI palette.
- **Zero-Dependency Code Highlighting & Lightbox:** Single-pass regex tokenizer for fenced code blocks with `[copy]` clipboard headers, plus a native `<dialog>` click-to-zoom lightbox for project screenshots.
- **Strict TypeScript & Automated Deployment:** Compiled with `"strict": true`, `"noUnusedLocals": true`, and `"noUnusedParameters": true`, and deployed automatically to GitHub Pages via GitHub Actions.

---

## Architecture

```mermaid
flowchart LR
    MD["src/content/**/*.md<br/>(Markdown + CV PDF)"] -- "Vite import.meta.glob" --> VFS["VirtualFS<br/>(resolve, list, read)"]
    VFS --> APP["App<br/>(hash router, navbar, hotkeys)"]
    APP --> NV["NormalView<br/>(Neofetch hero, TUI cards, statusbar)"]
    APP --> TV["TerminalView<br/>(shell, history, Tab autocomplete)"]
    TV --> CMD["Commands<br/>(ls, cd, cat, pwd, whoami, help, clear, exit)"]
    NV --> RMD["renderMarkdown()<br/>(marked + syntax highlight + lightbox)"]
    CMD --> RMD
    RMD -. "dynamic import()" .-> MER["Mermaid<br/>(custom dark TUI theme)"]
```

---

## Terminal Commands

| Command | Description |
| :--- | :--- |
| `whoami` | Display developer profile summary, stack, and clickable contact links |
| `ls [path]` | List directory contents (color-coded & clickable; supports `~` paths) |
| `cd [path]` | Change directory (supports `/`, `..`, `~`, `~/projects`) |
| `cat <file>` | Render a Markdown file directly inside the terminal |
| `pwd` | Print the current working directory |
| `help` | Display all available commands in aligned columns |
| `clear` | Clear terminal output |
| `exit` | Return to Normal View |

*(Also supports `Tab` autocompletion for commands and paths, plus `ArrowUp` / `ArrowDown` command history.)*

---

## Project Structure

```text
PersonalWebsite/
├── .github/workflows/
│   ├── ci.yml                     # Pull request & main branch lint, test, and build checks
│   └── deploy.yml                 # Lint/test-gated GitHub Pages CI/CD
├── docs/screenshots/              # README showcase screenshots
├── public/projects/               # Static screenshots referenced by project READMEs
├── tests/                         # Vitest unit tests (VirtualFS, highlighter, card metadata)
└── src/
    ├── app.ts                     # Router, tmux navbar, hotkeys (1/2/3/`), view switcher
    ├── main.ts                    # App entry point & bootstrap
    ├── virtualFS.ts               # Compile-time virtual filesystem over src/content/**/*.md
    ├── commands/                  # Terminal commands (cat, cd, clear, exit, help, ls, pwd, whoami)
    ├── content/                   # Bio (read.md), CV (cv.pdf), and projects/<slug>/read.md
    ├── data/                      # Structured profile & portfolio metadata (profile.ts)
    ├── lib/                       # Markdown renderer, syntax highlighter, card metadata, Mermaid, lightbox
    ├── styles/                    # Design tokens, layout, component, and UI element stylesheets
    │   ├── tokens.css             # Color, typography, spacing, and z-index tokens
    │   ├── layout/                # App shell and page frame styles
    │   ├── components/            # Hero, cards, markdown prose, and lightbox styles
    │   └── uiElements/            # Navbar, view toggle, and view-specific styles
    └── views/                     # View interface, NormalView (TUI), TerminalView
```

---

## Local Development

### Prerequisites
- **Node.js 20+** and **npm**

### Run Locally
```bash
git clone https://github.com/Denys1209/PersonalWebsite.git
cd PersonalWebsite
npm install
npm run dev
```

Open `http://localhost:5173/PersonalWebsite/`.

### Production Build & Preview
```bash
npm run build
npm run preview
```

### Adding a New Project
1. Create `src/content/projects/<project-slug>/read.md`.
2. *(Optional)* Put screenshots in `public/projects/<project-slug>/` and reference them as `projects/<project-slug>/<image>.png`.
3. *(Optional)* Add its GitHub URL and stack tag to `PROJECT_REPOS` and `PROJECT_OVERRIDES` in `src/views/normalView.ts`.

The project automatically appears in both `#/projects` (Normal View) and `ls ~/projects` (Terminal View).

---

## License

MIT — see [LICENSE](LICENSE).
