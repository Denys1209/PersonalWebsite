export type ArchiveCategory = "web" | "systems" | "roots";
export type ArchiveFilter = "all" | ArchiveCategory;
export type ArchiveStatusTone = "completed" | "archived";

export interface ArchiveSummarySegment {
  text: string;
  code?: boolean;
}

export interface ArchiveEntry {
  id: string;
  path: string;
  year: string;
  name: string;
  category: ArchiveCategory;
  summary: string | readonly ArchiveSummarySegment[];
  stack: readonly string[];
  status?: {
    label: "Completed" | "Companion" | "Archived";
    tone: ArchiveStatusTone;
  };
  repoUrl: string;
}

export interface ArchiveFilterOption {
  id: ArchiveFilter;
  label: string;
}

export const ARCHIVE_FILTERS: readonly ArchiveFilterOption[] = [
  { id: "all", label: "all" },
  { id: "web", label: "web / backend" },
  { id: "systems", label: "systems / hardware" },
  { id: "roots", label: "early-roots" },
];

export const ARCHIVED_BUILDS: readonly ArchiveEntry[] = [
  {
    id: "quote-craft",
    path: "/archive/quote-craft",
    year: "2026",
    name: "quote-craft",
    category: "web",
    summary:
      "Study platform for Irish Leaving Cert English students to search, tag, and organize literature quotes with a .NET 9 backend.",
    stack: ["Next.js", "TypeScript", "HeroUI", ".NET 9"],
    status: { label: "Completed", tone: "completed" },
    repoUrl: "https://github.com/Denys1209/QuoteCraft",
  },
  {
    id: "diplom-website",
    path: "/archive/diplom-website",
    year: "2024–2025",
    name: "diplom-website",
    category: "web",
    summary: [
      {
        text: "Customer-facing Anytour travel storefront consuming auto-generated TypeScript DTOs from ",
      },
      { text: "diplom-web-api", code: true },
      { text: "." },
    ],
    stack: ["Next.js 14", "TypeScript", "TypeGen DTOs"],
    status: { label: "Companion", tone: "archived" },
    repoUrl: "https://github.com/Diplom-2024-step/diplom-website",
  },
  {
    id: "web-api-for-hikka",
    path: "/archive/web-api-for-hikka",
    year: "2024–2025",
    name: "web-api-for-hikka",
    category: "web",
    summary:
      "Collaborative anime catalog backend featuring 59 controllers, Prometheus/OpenTelemetry metrics, and 157 test files.",
    stack: [".NET 8", "PostgreSQL", "Docker", "Prometheus"],
    status: { label: "Archived", tone: "archived" },
    repoUrl: "https://github.com/Hikka-to/WebApiForHikka",
  },
  {
    id: "language-of-programming",
    path: "/archive/language-of-programming",
    year: "2022–2023",
    name: "language-of-programming",
    category: "systems",
    summary:
      "Hand-written C++ tree-walking interpreter supporting structs, references, functions, and multidimensional lists.",
    stack: ["C++", "Lexer / AST", "Interpreter"],
    status: { label: "Archived", tone: "archived" },
    repoUrl: "https://github.com/Denys1209/language-of-programming",
  },
  {
    id: "pd280-manager-studio",
    path: "/archive/pd280-manager-studio",
    year: "2024",
    name: "pd280-manager-studio",
    category: "systems",
    summary:
      "Desktop studio interfacing with PD280/PD290I POS hardware displays over COM serial ports via native DLL P/Invoke for graphics and QR codes.",
    stack: ["C#", "WinForms", "COM Serial", "P/Invoke"],
    status: { label: "Completed", tone: "completed" },
    repoUrl: "https://github.com/Denys1209/PD280-i-manager-studio",
  },
  {
    id: "help-veteranam",
    path: "/archive/help-veteranam",
    year: "2025",
    name: "help-veteranam",
    category: "web",
    summary:
      "Civic web platform connecting veterans with volunteers through moderated approval queues, help requests, and task tracking.",
    stack: ["PHP", "Laravel", "Filament", "SQL"],
    status: { label: "Completed", tone: "completed" },
    repoUrl: "https://github.com/Denys1209/diplom-project-help-veteranam",
  },
];

export const EARLY_ROOTS: readonly ArchiveEntry[] = [
  {
    id: "artificial-life",
    path: "/archive/early-roots/artificial-life",
    year: "2021",
    name: "artificial-life",
    category: "roots",
    summary:
      "Bacterial life simulation exploring object-oriented architecture and the Abstract Factory design pattern across entities and commands.",
    stack: ["C++", "OOP", "Simulation"],
    repoUrl: "https://github.com/Denys1209/Artifical_life",
  },
  {
    id: "country-game",
    path: "/archive/early-roots/country-game",
    year: "2021",
    name: "country-game",
    category: "roots",
    summary:
      "Multi-file C++ turn-based console nation strategy game with AI bot nations, infrastructure buildings, citizens, and military units.",
    stack: ["C++", "Console Game", "AI Bots"],
    repoUrl: "https://github.com/Denys1209/Country_game_in_consol",
  },
  {
    id: "tropico-console",
    path: "/archive/early-roots/tropico-console",
    year: "2020",
    name: "tropico-console",
    category: "roots",
    summary:
      "Earliest public repository: a 764-line Python console strategy game inspired by Tropico with political factions, factories, and turn-based economies.",
    stack: ["Python", "CLI"],
    repoUrl: "https://github.com/Denys1209/Tropico-in-the-console",
  },
];

export const ALL_ARCHIVE_ENTRIES: readonly ArchiveEntry[] = [
  ...ARCHIVED_BUILDS,
  ...EARLY_ROOTS,
];

const ARCHIVE_ENTRIES_BY_PATH = new Map<string, ArchiveEntry>(
  ALL_ARCHIVE_ENTRIES.map((entry) => [entry.path, entry]),
);

export function findArchiveEntryByPath(path: string): ArchiveEntry | undefined {
  const normalized = path.replace(/\/+$/, "");
  return ARCHIVE_ENTRIES_BY_PATH.get(normalized);
}
