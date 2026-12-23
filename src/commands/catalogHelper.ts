import type { TerminalContext } from "./command";

export type StatusTone =
  | "active"
  | "award"
  | "completed"
  | "archived"
  | "roots";

export interface CatalogEntry {
  slug: string;
  title: string;
  period: string;
  status: string;
  statusTone: StatusTone;
  summary: string;
  stack: readonly string[];
  repo: string;
  path: string;
}

export const FEATURED_CATALOG: readonly CatalogEntry[] = [
  {
    slug: "ai-chat",
    title: "AI Web Chat — Local Vision LLM Platform",
    period: "Jul 2026 – Present",
    status: "Completed",
    statusTone: "completed",
    summary:
      "Polyglot local multimodal chat stack bridging Next.js SSE, an ASP.NET Core 9 API with PostgreSQL, and a Python gRPC Gemma 4 server.",
    stack: [
      "C# / .NET 9",
      "Python",
      "gRPC",
      "Next.js",
      "PostgreSQL",
      "Gemma 4",
    ],
    repo: "https://github.com/Denys1209/AI-web-chat",
    path: "/projects/ai-chat",
  },
  {
    slug: "eco-instagram",
    title: "EcoInstagram — Pollution Mapping",
    period: "2022 – 2024",
    status: "4 Awards",
    statusTone: "award",
    summary:
      "Cross-platform Flutter + Firebase mobile app for geotagging pollution hotspots and coordinating community cleanups.",
    stack: ["Flutter", "Dart", "Firebase", "Google Maps"],
    repo: "https://github.com/Denys1209/EcoInstagram",
    path: "/projects/eco-instagram",
  },
  {
    slug: "ai-agent",
    title: "AI-Agent — Local Coding Agent",
    period: "Nov 2026 – Present",
    status: "Completed",
    statusTone: "completed",
    summary:
      "Local ReAct coding agent over gRPC with a @tool registry, ChromaDB semantic search, path sandboxing, and [y/N] write confirmation.",
    stack: ["Python", "gRPC", "ChromaDB", "Gemma 4"],
    repo: "https://github.com/Denys1209/ai-agent",
    path: "/projects/ai-agent",
  },
  {
    slug: "diplom-web-api",
    title: "Anytour Web API (DiplomWebApi)",
    period: "2024 – 2025",
    status: "Completed",
    statusTone: "completed",
    summary:
      "Clean Architecture .NET 8 REST API (32 controllers, PostgreSQL, .NET Aspire, 100+ xUnit/Testcontainers tests) led for a 5-person capstone team.",
    stack: [".NET 8", "PostgreSQL", ".NET Aspire", "Testcontainers", "Azure"],
    repo: "https://github.com/Diplom-2024-step/DiplomWebApi",
    path: "/projects/diplom-web-api",
  },
  {
    slug: "skin-cancer-detection",
    title: "AI-Powered Skin Cancer Detection",
    period: "2023 – 2024",
    status: "2nd National AI",
    statusTone: "award",
    summary:
      "Offline Flutter mobile app running 8 binary TFLite CNN classifiers with a published 6,000-image Kaggle dataset (research prototype).",
    stack: ["Flutter", "Dart", "TensorFlow Lite", "Python"],
    repo: "https://github.com/Denys1209/Cancer-Detection",
    path: "/projects/skin-cancer-detection",
  },
];

export const ARCHIVE_CATALOG: readonly CatalogEntry[] = [
  {
    slug: "quote-craft",
    title: "QuoteCraft",
    period: "2026",
    status: "Completed",
    statusTone: "completed",
    summary:
      "Study platform for Irish Leaving Cert English students to search, tag, and organize literature quotes with a .NET 9 backend.",
    stack: ["Next.js", "TypeScript", "HeroUI", ".NET 9"],
    repo: "https://github.com/Denys1209/QuoteCraft",
    path: "/archive/quote-craft",
  },
  {
    slug: "diplom-website",
    title: "Anytour Customer Website",
    period: "2024 – 2025",
    status: "Companion",
    statusTone: "archived",
    summary:
      "Customer-facing Anytour travel storefront consuming auto-generated TypeScript DTOs from diplom-web-api.",
    stack: ["Next.js 14", "TypeScript", "TypeGen DTOs"],
    repo: "https://github.com/Diplom-2024-step/diplom-website",
    path: "/archive/diplom-website",
  },
  {
    slug: "web-api-for-hikka",
    title: "Hikka-to Web API",
    period: "2024 – 2025",
    status: "Archived",
    statusTone: "archived",
    summary:
      "Collaborative anime catalog .NET 8 backend featuring 59 controllers, Prometheus/OpenTelemetry metrics, and 157 test files.",
    stack: [".NET 8", "PostgreSQL", "Docker", "Prometheus"],
    repo: "https://github.com/Hikka-to/WebApiForHikka",
    path: "/archive/web-api-for-hikka",
  },
  {
    slug: "language-of-programming",
    title: "Custom C++ Interpreter",
    period: "2022 – 2023",
    status: "Archived",
    statusTone: "archived",
    summary:
      "Hand-written C++ tree-walking interpreter supporting structs, references, functions, and multidimensional lists.",
    stack: ["C++", "Lexer / AST", "Interpreter"],
    repo: "https://github.com/Denys1209/language-of-programming",
    path: "/archive/language-of-programming",
  },
  {
    slug: "pd280-manager-studio",
    title: "PD280 IManager Studio",
    period: "2024",
    status: "Completed",
    statusTone: "completed",
    summary:
      "C# WinForms studio interfacing with PD280/PD290I POS hardware displays over COM serial ports via native DLL P/Invoke.",
    stack: ["C#", "WinForms", "COM Serial", "P/Invoke"],
    repo: "https://github.com/Denys1209/PD280-i-manager-studio",
    path: "/archive/pd280-manager-studio",
  },
  {
    slug: "help-veteranam",
    title: "Help Veteranam",
    period: "2025",
    status: "Completed",
    statusTone: "completed",
    summary:
      "Civic Laravel 12 + Filament 3.3 platform connecting veterans with volunteers through moderated approval queues and map-pinned requests.",
    stack: ["PHP 8.2", "Laravel 12", "Filament 3.3", "SQL"],
    repo: "https://github.com/Denys1209/diplom-project-help-veteranam",
    path: "/archive/help-veteranam",
  },
];

export const EARLY_ROOTS_CATALOG: readonly CatalogEntry[] = [
  {
    slug: "artificial-life",
    title: "Artificial Life",
    period: "2021",
    status: "Early Root",
    statusTone: "roots",
    summary:
      "Bacterial life simulation in C++ exploring OOP polymorphism and the Abstract Factory design pattern.",
    stack: ["C++", "OOP", "Simulation"],
    repo: "https://github.com/Denys1209/Artifical_life",
    path: "/archive/early-roots/artificial-life",
  },
  {
    slug: "country-game",
    title: "Country Game in Console",
    period: "2021",
    status: "Early Root",
    statusTone: "roots",
    summary:
      "Multi-file C++ turn-based console nation strategy game with AI bot nations, buildings, citizens, and military units.",
    stack: ["C++", "Console Game", "AI Bots"],
    repo: "https://github.com/Denys1209/Country_game_in_consol",
    path: "/archive/early-roots/country-game",
  },
  {
    slug: "tropico-console",
    title: "Tropico in the Console",
    period: "2020",
    status: "Early Root",
    statusTone: "roots",
    summary:
      "Earliest public repository: a 763-line Python console strategy game inspired by Tropico with factions, factories, and turn economies.",
    stack: ["Python", "CLI"],
    repo: "https://github.com/Denys1209/Tropico-in-the-console",
    path: "/archive/early-roots/tropico-console",
  },
];

export function renderCatalogSection(
  terminal: TerminalContext,
  options: {
    heading: string;
    subtitle: string;
    entries: readonly CatalogEntry[];
    tone?: "featured" | "archive" | "roots";
  },
): HTMLElement {
  const section = document.createElement("div");
  section.className = "terminal-catalog-section";
  if (options.tone === "roots") {
    section.classList.add("terminal-catalog-section--roots");
  }

  const head = document.createElement("div");
  head.className = "terminal-catalog-head";

  const title = document.createElement("span");
  title.className = "terminal-catalog-heading";
  title.textContent = options.heading;

  const sub = document.createElement("span");
  sub.className = "terminal-catalog-sub";
  sub.textContent = options.subtitle;

  head.append(title, sub);
  section.append(head);

  for (const entry of options.entries) {
    const item = document.createElement("div");
    item.className = "terminal-catalog-item";

    const top = document.createElement("div");
    top.className = "terminal-catalog-top";

    const nameWrap = document.createElement("div");
    nameWrap.className = "terminal-catalog-name-wrap";

    const slug = document.createElement("span");
    slug.className = "terminal-catalog-slug";
    slug.textContent = `> ${entry.slug}`;

    const entryTitle = document.createElement("span");
    entryTitle.className = "terminal-catalog-title";
    entryTitle.textContent = `— ${entry.title}`;

    nameWrap.append(slug, entryTitle);

    const meta = document.createElement("div");
    meta.className = "terminal-catalog-meta";

    const period = document.createElement("span");
    period.className = "terminal-catalog-period";
    period.textContent = entry.period;

    const pill = document.createElement("span");
    pill.className = `terminal-status-pill terminal-status-pill--${entry.statusTone}`;
    pill.textContent = entry.status;

    meta.append(period, pill);
    top.append(nameWrap, meta);

    const summary = document.createElement("p");
    summary.className = "terminal-catalog-summary";
    summary.textContent = entry.summary;

    const stackRow = document.createElement("div");
    stackRow.className = "terminal-skill-tags";
    for (const tech of entry.stack) {
      const chip = document.createElement("span");
      chip.className = "terminal-skill-pill";
      chip.textContent = tech;
      stackRow.append(chip);
    }

    const actions = document.createElement("div");
    actions.className = "terminal-catalog-actions";

    const cdBtn = document.createElement("button");
    cdBtn.type = "button";
    cdBtn.className = "terminal-action-btn";
    cdBtn.textContent = `cd ~${entry.path}`;
    cdBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      void terminal.runCommand(`cd ~${entry.path}`);
    });

    const catBtn = document.createElement("button");
    catBtn.type = "button";
    catBtn.className = "terminal-action-btn";
    catBtn.textContent = "cat read.md";
    catBtn.setAttribute("aria-label", `cat read.md for ${entry.slug}`);
    catBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      void terminal.runCommand(`cat ~${entry.path}/read.md`);
    });

    const repoLink = document.createElement("a");
    repoLink.className = "terminal-action-link";
    repoLink.href = entry.repo;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.textContent = "[repo ↗]";
    repoLink.setAttribute("aria-label", `[repo ↗] ${entry.slug}`);

    actions.append(cdBtn, catBtn, repoLink);
    item.append(top, summary, stackRow, actions);
    section.append(item);
  }

  return section;
}
