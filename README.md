# PersonalWebsite — Dual-Mode TUI & Interactive Terminal Portfolio

[![Deploy to GitHub Pages](https://github.com/Denys1209/PersonalWebsite/actions/workflows/deploy.yml/badge.svg)](https://github.com/Denys1209/PersonalWebsite/actions/workflows/deploy.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Zero Framework](https://img.shields.io/badge/Runtime-Zero%20Framework-3fb950)
![Tests](https://img.shields.io/badge/Vitest-113%20Tests-6E9F18?logo=vitest&logoColor=white)

A zero-framework personal portfolio for **Denys Ilchenko** built with **TypeScript + Vite**, combining a **Modern TUI / Neovim-inspired Normal View** with an **interactive bash-like Terminal View** — both backed by the same compile-time virtual filesystem (`src/content/**/*.md`).

**Live Site:** [denys1209.github.io/PersonalWebsite](https://denys1209.github.io/PersonalWebsite/) · **LinkedIn:** [linkedin.com/in/denys-ilchenko-dev](https://www.linkedin.com/in/denys-ilchenko-dev/)

---

## Screenshots

### Home — Neofetch Hero, Featured 5 & Journey (`#/`)
![Home Neofetch Hero](docs/screenshots/home.png)

*2-column TUI hero (`guest@denys:~$ whoami`, ASCII banner, 1-row CTA bar for Projects, CV, GitHub, LinkedIn, and Email, plus a `denys@ireland` Neofetch spec card) above the 5 Featured project cards, `My Journey` with milestone rail, Technical Skills, and `> ~/archive` link bar.*

### Projects — Featured 5 Bento Grid (`#/projects`)
![Projects Bento Grid](docs/screenshots/projects.png)

*5 flagship projects (`ai-chat`, `eco-instagram`, `ai-agent`, `diplom-web-api`, `skin-cancer-detection`) with full-card clickable links, live media/telemetry previews, dates, semantic status pills, and direct repository links.*

### Project README — Recruiter Summary, Mermaid Diagrams & Lightbox (`#/projects/ai-chat`)
![Project README View](docs/screenshots/project-readme.png)

*Every project and archive detail page includes a plain-English recruiter summary, a top-right `[↗] GitHub` link, lazy-loaded dark-TUI Mermaid diagrams with `[zoom]` lightbox support, zero-dependency syntax highlighting with `[copy]` headers, responsive mobile tables/galleries, and a sticky scroll `%` statusbar.*

### Interactive Terminal View (`>_ terminal`)
![Interactive Terminal View](docs/screenshots/terminal.png)

*Switch anytime via the navbar toggle (`>_ terminal` / `[×] gui`), `Escape`, or backtick (`` ` ``). Includes clickable quick-command chips (`whoami`, `projects`, `ls ~`, `cv`, `help`), color-coded clickable `ls`, `open` into Normal View, `cv --extended`, `Tab` autocomplete, `↑`/`↓` command history, and `~` home-path expansion.*

---

## Key Features

- **Dual-Mode Interface (Shared State & Routing):** Switch seamlessly between **Normal View** and **Terminal View** while preserving the current URL hash (`#/projects/...`, `#/archive/...`, `#/cv?v=extended`) and persisting mode preference in `localStorage`.
- **Compile-Time Virtual Filesystem (`VirtualFS`):** Indexes every Markdown document under `src/content/**/*.md` via Vite's `import.meta.glob` (`?raw`, `eager: true`) alongside virtual root PDFs (`~/cv.pdf`, `~/cv-extended.pdf`), with POSIX-style path resolution (`..`, `.`, `~`, `~/...`).
- **Curated Featured 5 + Dedicated Archive & Early Roots (`#/archive`):** Separates 5 flagship engineering builds on `~/home` & `~/projects` from 6 archived/companion builds and 3 Early Roots builds (2020–2021) on `#/archive`, complete with interactive category filter chips and clickable detail pages.
- **Dual CV Switcher & Reproducible PDF Pipeline (`#/cv`):** Defaults to the **1-page Tech/SWE CV (`cv.pdf`)** with a TUI toggle to the **2-page Extended CV (`cv-extended.pdf`)** synced to `#/cv?v=extended`, `#navpanes=0&view=FitH` desktop viewer, a responsive mobile preview card below `640px`, and an `npm run cv:build` headless Chrome/Edge A4 PDF generator from editable HTML templates.
- **Modern TUI / Neovim Aesthetic & Mobile Polish:** Layered GitHub-Dark palette (`#0d1117` / `#12171f` / `#161b22`), **JetBrains Mono** typography, single-row mobile navbar (`40px` tap targets), keyboard shortcuts (`1` Home, `2` Projects, `3` Archive, `4` CV, `` ` `` Toggle View), sticky Neovim statusline, responsive Mermaid diagrams, and 1-column mobile screenshot galleries.
- **Strict Quality Gates & Automated Deployment:** Strict TypeScript (`"strict": true`), Biome linting (`--error-on-warnings`), and **113 Vitest (`happy-dom`) tests** enforced in GitHub Actions CI before deploying to GitHub Pages.

---

## Architecture

```mermaid
flowchart LR
    MD["src/content/**/*.md<br/>+ cv.pdf / cv-extended.pdf"] -- "Vite import.meta.glob" --> VFS["VirtualFS<br/>(resolve, list, read)"]
    VFS --> APP["App<br/>(hash+query router, navbar, hotkeys)"]
    APP --> NV["NormalView<br/>(Hero, Featured 5, Archive, Dual CV, Statusbar)"]
    APP --> TV["TerminalView<br/>(shell, quick chips, history, Tab autocomplete)"]
    TV --> CMD["Commands<br/>(ls, cd, cat, open, pwd, whoami, skills, projects, archive, cv, help, clear, exit)"]
    NV --> RMD["renderMarkdown()<br/>(marked + syntax highlight + table/gallery + lightbox)"]
    CMD --> RMD
    RMD -. "dynamic import()" .-> MER["Mermaid<br/>(dark TUI theme + zoom lightbox)"]
```

---

## Terminal Commands

| Command | Description |
| :--- | :--- |
| `whoami` | Display developer profile summary, stack, and clickable contact links |
| `skills` | Render categorized technical skills matrix |
| `projects` | List the 5 featured projects with clickable navigation |
| `archive` | List archived builds and Early Roots (`2020–2021`) |
| `cv [--extended]` | Download 1-page Tech CV (`cv.pdf`) or 2-page Extended CV (`cv-extended.pdf`) with viewer link |
| `open <path>` | Open a file or CV directly in Normal View (e.g., `open cv.pdf`, `open cv-extended.pdf`) |
| `ls [path]` | List directory contents (color-coded & clickable; supports `~` paths) |
| `cd [path]` | Change directory (supports `/`, `..`, `~`, `~/projects`, `~/archive/early-roots`) |
| `cat <file>` | Render a Markdown file or CV download card directly inside the terminal |
| `pwd` | Print the current working directory (`~`, `~/projects`, …) |
| `help` | Display all available commands in aligned columns |
| `clear` | Clear terminal output |
| `exit` | Return to Normal View (also `Esc` or `` ` ``) |

*(Also supports clickable quick-command chips on launch, `Tab` autocompletion for commands and paths, and `ArrowUp` / `ArrowDown` command history.)*

---

## Project Structure

```text
PersonalWebsite/
├── .github/workflows/
│   ├── ci.yml                     # Pull request & main branch lint, test, and build checks
│   └── deploy.yml                 # Lint/test-gated GitHub Pages CI/CD
├── docs/screenshots/              # README showcase screenshots
├── public/                        # Favicon (favicon.svg) & static project media (.webp/.gif)
├── scripts/
│   └── build-cv.mjs               # Headless Chrome/Edge A4 PDF generator for both CVs
├── tests/                         # 9 Vitest suites (113 tests: VFS, commands, home, archive, CV, markdown, favicon)
└── src/
    ├── app.ts                     # Hash + query router, navbar, hotkeys (1/2/3/4/`), view switcher
    ├── main.ts                    # App entry point & bootstrap
    ├── virtualFS.ts               # Compile-time virtual filesystem over src/content/**/*.md
    ├── commands/                  # 13 terminal commands + CV helper
    ├── content/
    │   ├── read.md                # My Journey & root README
    │   ├── cv/                    # Editable 1-page & 2-page A4 HTML CV sources
    │   ├── cv.pdf                 # Default 1-page Tech/SWE CV
    │   ├── cv-extended.pdf        # 2-page Extended CV
    │   ├── projects/              # 5 featured project case studies
    │   └── archive/               # 6 archived builds + early-roots/ (3 builds)
    ├── data/                      # profile.ts, archive.ts, cv.ts
    ├── lib/                       # Markdown renderer, syntax highlighter, card metadata, Mermaid, lightbox
    ├── styles/                    # Layered CSS tokens, shell, components (hero, cards, archive, cv, markdown, lightbox), and views
    └── views/                     # View interface, NormalView (+ normal/* modules), TerminalView
```

---

## Local Development

### Prerequisites
- **Node.js 20+** and **npm**
- *(Optional, for `npm run cv:build`)* Local Chrome or Edge binary

### Run Locally
```bash
git clone https://github.com/Denys1209/PersonalWebsite.git
cd PersonalWebsite
npm install
npm run dev
```

Open `http://localhost:5173/PersonalWebsite/`.

### Scripts
```bash
npm run lint       # Biome check (--error-on-warnings) across src/ and tests/
npm test           # Run all 113 Vitest unit & DOM tests
npm run cv:build   # Regenerate src/content/cv.pdf & cv-extended.pdf from HTML sources
npm run build      # TypeScript typecheck + Vite production build
npm run preview    # Preview the production build locally
```

### Adding a New Project
1. Create `src/content/projects/<project-slug>/read.md` (or `src/content/archive/<slug>/read.md` for archived builds).
2. *(Optional)* Put screenshots in `public/projects/<project-slug>/` and reference them as `projects/<project-slug>/<image>.webp`.
3. Add its metadata (GitHub URL, stack pills, date range, preview) to `PROJECTS` in `src/data/profile.ts` (or `src/data/archive.ts`).

The project automatically appears in Normal View and Terminal View (`ls ~/projects` / `ls ~/archive`).

---

## License

MIT — see [LICENSE](LICENSE).
