export interface SkillGroup {
  category: string;
  items: readonly string[];
}

export interface DeveloperProfile {
  name: string;
  role: string;
  location: string;
  availability: string;
  education: string;
  status: string;
  focus: string;
  awards: string;
  coreStack: string;
  terminalStack: string;
  email: string;
  githubUrl: string;
  githubDisplay: string;
  tagline: string;
  asciiBanner: string;
  swatches: readonly string[];
  skills: readonly SkillGroup[];
}

export type ProjectTier = "featured" | "archive" | "early-roots";
export type ProjectStatusTone = "active" | "completed" | "award";

export interface DescriptionPart {
  text: string;
  code?: boolean;
}

export interface ProjectLink {
  label: string;
  href: string;
  external?: boolean;
  /** Appended inside .sr-only so identical visible labels remain distinct for screen readers. */
  srSuffix?: string;
}

export type ProjectVisualPreview =
  | {
      type: "chat";
      frameTitle: string;
      frameMeta: string;
      threads: readonly string[];
      userPrompt: string;
      assistantPrefix: string;
      mathFormula: string;
      assistantSlopeVar: string;
      assistantSuffix: string;
      archNodes: readonly { label: string; accent?: boolean }[];
    }
  | {
      type: "metrics";
      frameTitle: string;
      frameMeta: string;
      cells: readonly { value: string; label: string }[];
    }
  | {
      type: "terminal";
      frameTitle: string;
      frameMeta: string;
      lines: readonly {
        prefix?: string;
        prefixTone?: "info" | "warn" | "ok";
        text: string;
        lineTone?: "info" | "warn" | "ok";
      }[];
    };

export interface ProjectConfig {
  repo: string;
  tag: string;
  order: number;
  tier: ProjectTier;
  title?: string;
  summary?: string;
  dateRange?: string;
  statusLabel?: string;
  statusTone?: ProjectStatusTone;
  isLead?: boolean;
  description?: readonly DescriptionPart[];
  proofHighlights?: readonly string[];
  stackPills?: readonly string[];
  visualPreview?: ProjectVisualPreview;
  footerLinks?: readonly ProjectLink[];
}

export const HOME_COUNTS = {
  featured: 5,
  archive: 9,
  archiveSummary:
    "6 older & companion builds (2022–2026) + 3 early roots (2020–2021)",
} as const;

export const PROFILE: DeveloperProfile = {
  name: "Denys Ilchenko",
  role: "SWE Intern / Junior SWE",
  location: "Co. Mayo, Ireland (Remote / Relocate)",
  availability: "Immediate / Summer 2027",
  education: "QQI L5 Cloud · 589/625 CAO",
  status: "Open to work & internships",
  focus: ".NET · TypeScript · Python · Flutter",
  awards: "2nd National AI · Infomatrix Silver",
  coreStack: "C#, Python, TypeScript, Next.js, Flutter",
  terminalStack:
    "C# / .NET · TypeScript · Python · Flutter · PostgreSQL · Azure",
  email: "dentef767@gmail.com",
  githubUrl: "https://github.com/Denys1209",
  githubDisplay: "github.com/Denys1209",
  tagline:
    "Junior Software Engineer & CS Student — building .NET / TypeScript backends, local AI systems, and developer tooling in Ireland.",
  asciiBanner: [
    "██████╗ ███████╗███╗   ██╗██╗   ██╗███████╗",
    "██╔══██╗██╔════╝████╗  ██║╚██╗ ██╔╝██╔════╝",
    "██║  ██║█████╗  ██╔██╗ ██║ ╚████╔╝ ███████╗",
    "██║  ██║██╔══╝  ██║╚██╗██║  ╚██╔╝  ╚════██║",
    "██████╔╝███████╗██║ ╚████║   ██║   ███████║",
    "╚═════╝ ╚══════╝╚═╝  ╚═══╝   ╚═╝   ╚══════╝",
  ].join("\n"),
  swatches: [
    "var(--border-subtle)",
    "var(--accent-red)",
    "var(--term-green)",
    "var(--accent-amber)",
    "var(--term-blue)",
    "var(--accent-purple)",
    "var(--accent-cyan)",
    "var(--text-primary)",
  ],
  skills: [
    {
      category: "Backend & Systems",
      items: [
        "C# / ASP.NET Core",
        "EF Core",
        "Python",
        "gRPC",
        "PostgreSQL",
        "REST / SSE",
      ],
    },
    {
      category: "Frontend & Mobile",
      items: [
        "TypeScript",
        "Next.js",
        "React",
        "Tailwind CSS",
        "Flutter / Dart",
      ],
    },
    {
      category: "Cloud, ML & Tooling",
      items: [
        "Azure App Service",
        "Azure Postgres",
        "Docker",
        "xUnit / Testcontainers",
        "GitHub Actions",
        "PyTorch / TFLite",
      ],
    },
  ],
};

export const PROJECTS: Record<string, ProjectConfig> = {
  "ai-chat": {
    repo: "https://github.com/Denys1209/AI-web-chat",
    tag: "C# · Python · Next.js",
    order: 0,
    tier: "featured",
    isLead: true,
    title: "ai-chat — Local Vision LLM Platform",
    dateRange: "Jul 2026 – Present",
    statusLabel: "● Active",
    statusTone: "active",
    description: [
      {
        text: "Polyglot local multimodal chat stack bridging a Next.js SSE client, an ASP.NET Core 9 API with PostgreSQL persistence, and a custom Python gRPC inference server running Gemma 4 vision locally.",
      },
    ],
    proofHighlights: [
      "★ Saves partial SSE streams on disconnect",
      "★ Authenticated media & thread isolation",
    ],
    stackPills: [
      "C# / .NET 9",
      "Python",
      "gRPC",
      "Next.js",
      "PostgreSQL",
      "Gemma 4",
    ],
    visualPreview: {
      type: "chat",
      frameTitle: "clean-chat-ui.webp",
      frameMeta: "100% local · Gemma 4",
      threads: ["hookes-law-lab", "grpc-streaming", "vision-ocr-test"],
      userPrompt: "Derive spring force from graph.",
      assistantPrefix: "By Hooke's Law, ",
      mathFormula: "F = −kx",
      assistantSlopeVar: "k",
      assistantSuffix: " = 14.2 N/m...",
      archNodes: [
        { label: "Next.js SSE" },
        { label: ".NET 9 API" },
        { label: "Python gRPC", accent: true },
        { label: "Gemma 4" },
      ],
    },
    footerLinks: [
      {
        label: "[case study →]",
        href: "#/projects/ai-chat",
        srSuffix: "for ai-chat",
      },
      {
        label: "[demo series ↗]",
        href: "https://www.youtube.com/watch?v=ekQtCD5E190&list=PLaiCi9FUe9uI&index=9",
        external: true,
        srSuffix: "for ai-chat",
      },
      {
        label: "[backend ↗]",
        href: "https://github.com/Denys1209/AI-web-chat",
        external: true,
      },
      {
        label: "[frontend ↗]",
        href: "https://github.com/Denys1209/ai-web-chat-webPart",
        external: true,
      },
    ],
  },
  "eco-instagram": {
    repo: "https://github.com/Denys1209/EcoInstagram",
    title: "eco-instagram — Pollution Mapping",
    tag: "Flutter · Firebase",
    order: 1,
    tier: "featured",
    dateRange: "2022 – 2024",
    statusLabel: "4 Awards",
    statusTone: "award",
    description: [
      {
        text: "Cross-platform mobile app enabling citizens to geotag and report local pollution sites with real-time map pins, photo uploads, and municipal cleanup tracking via Firebase Auth, Firestore, and Storage.",
      },
    ],
    stackPills: ["Flutter", "Dart", "Firebase", "Google Maps"],
    visualPreview: {
      type: "metrics",
      frameTitle: "eco-map-ui.webp",
      frameMeta: "Flutter · Firebase",
      cells: [
        { value: "Silver", label: "Infomatrix UA" },
        { value: "4th", label: "ISEF Ukraine" },
        { value: "Bronze", label: "Genius Olympiad" },
      ],
    },
    footerLinks: [
      {
        label: "[case study →]",
        href: "#/projects/eco-instagram",
        srSuffix: "for eco-instagram",
      },
      {
        label: "[github ↗]",
        href: "https://github.com/Denys1209/EcoInstagram",
        external: true,
        srSuffix: "for eco-instagram",
      },
    ],
  },
  "ai-agent": {
    repo: "https://github.com/Denys1209/ai-agent",
    title: "ai-agent — Local Coding Agent",
    tag: "Python · gRPC",
    order: 2,
    tier: "featured",
    dateRange: "Nov 2026 – Present",
    statusLabel: "● Active",
    statusTone: "active",
    description: [
      { text: "Local ReAct coding agent over gRPC with a " },
      { text: "@tool", code: true },
      {
        text: " registry, ChromaDB semantic search, strict path sandboxing, ",
      },
      { text: "[y/N]", code: true },
      { text: " write confirmation, and structured tracing." },
    ],
    stackPills: ["Python", "gRPC", "ChromaDB", "Gemma 4"],
    visualPreview: {
      type: "terminal",
      frameTitle: "agent-trace.gif (15s demo)",
      frameMeta: "gRPC · ChromaDB",
      lines: [
        {
          prefix: "[step 1]",
          prefixTone: "info",
          text: ' search_code("SSE cancel") → 3 hits',
        },
        {
          prefix: "[step 2]",
          prefixTone: "info",
          text: ' edit_file("StreamHandler.cs")',
        },
        {
          prefix: "Allow write inside workspace? [y/N]:",
          prefixTone: "warn",
          text: " y",
        },
        {
          text: "✓ Applied · logged to trace.jsonl",
          lineTone: "ok",
        },
      ],
    },
    footerLinks: [
      {
        label: "[case study →]",
        href: "#/projects/ai-agent",
        srSuffix: "for ai-agent",
      },
      {
        label: "[github ↗]",
        href: "https://github.com/Denys1209/ai-agent",
        external: true,
        srSuffix: "for ai-agent",
      },
    ],
  },
  "diplom-web-api": {
    repo: "https://github.com/Diplom-2024-step/DiplomWebApi",
    title: "diplom-web-api — Anytour Platform",
    tag: ".NET 8",
    order: 3,
    tier: "featured",
    dateRange: "2024 – 2025",
    statusLabel: "Completed",
    statusTone: "completed",
    description: [
      {
        text: "Led a 5-person team (3 designers, 2 engineers) shipping an international tour platform. Owned the Clean Architecture .NET 8 REST API, PostgreSQL schema, Azure deployment, and automated integration tests.",
      },
    ],
    stackPills: [
      ".NET 8",
      "PostgreSQL",
      ".NET Aspire",
      "Testcontainers",
      "Azure",
    ],
    visualPreview: {
      type: "metrics",
      frameTitle: "aspire-dashboard.webp",
      frameMeta: "Azure App Service",
      cells: [
        { value: "32", label: "API Controllers" },
        { value: "100+", label: "xUnit / TC Tests" },
        { value: "5", label: "Team Led" },
      ],
    },
    footerLinks: [
      {
        label: "[case study →]",
        href: "#/projects/diplom-web-api",
        srSuffix: "for diplom-web-api",
      },
      {
        label: "[api ↗]",
        href: "https://github.com/Diplom-2024-step/DiplomWebApi",
        external: true,
      },
      {
        label: "[admin ↗]",
        href: "https://github.com/Diplom-2024-step/admin-panel-diplom",
        external: true,
      },
    ],
  },
  "skin-cancer-detection": {
    repo: "https://github.com/Denys1209/Cancer-Detection",
    title: "skin-cancer-detection",
    tag: "Flutter · AI/ML",
    order: 4,
    tier: "featured",
    dateRange: "2023 – 2024",
    statusLabel: "2nd National AI",
    statusTone: "award",
    description: [
      {
        text: "Offline Flutter mobile app running 8 binary TFLite CNN classifiers for preliminary lesion screening, backed by a published 6,000-image Kaggle dataset (research prototype, not clinical diagnosis).",
      },
    ],
    stackPills: ["Flutter", "Dart", "TensorFlow Lite", "Python"],
    visualPreview: {
      type: "metrics",
      frameTitle: "flutter-mobile-ui.webp",
      frameMeta: "8 TFLite CNNs",
      cells: [
        { value: "6,000", label: "Kaggle Images" },
        { value: "8 Binary", label: "CNN Classifiers" },
        { value: "Offline", label: "On-Device TFLite" },
      ],
    },
    footerLinks: [
      {
        label: "[case study →]",
        href: "#/projects/skin-cancer-detection",
        srSuffix: "for skin-cancer-detection",
      },
      {
        label: "[github ↗]",
        href: "https://github.com/Denys1209/Cancer-Detection",
        external: true,
        srSuffix: "for skin-cancer-detection",
      },
      {
        label: "[kaggle ↗]",
        href: "https://www.kaggle.com/datasets/dentef/skinimages",
        external: true,
      },
    ],
  },
  "diplom-website": {
    repo: "https://github.com/Diplom-2024-step/diplom-website",
    tag: "Next.js · TS",
    order: 5,
    tier: "archive",
  },
  "quote-craft": {
    repo: "https://github.com/Denys1209/QuoteCraft",
    tag: "Next.js · HeroUI",
    order: 6,
    tier: "archive",
  },
  "web-api-for-hikka": {
    repo: "https://github.com/Hikka-to/WebApiForHikka",
    title: "Hikka-to Web API",
    tag: ".NET 8",
    order: 7,
    tier: "archive",
  },
};

export function getFeaturedProjectSlugs(): string[] {
  return Object.entries(PROJECTS)
    .filter(([, cfg]) => cfg.tier === "featured")
    .sort(([, a], [, b]) => a.order - b.order)
    .map(([slug]) => slug);
}
