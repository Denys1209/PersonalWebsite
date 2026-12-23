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
  linkedinUrl: string;
  linkedinDisplay: string;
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
      type: "image";
      frameTitle: string;
      frameMeta: string;
      src: string;
      alt: string;
      width: number;
      height: number;
      isLcp?: boolean;
      archNodes?: readonly { label: string; accent?: boolean }[];
    }
  | {
      type: "metrics";
      frameTitle: string;
      frameMeta: string;
      cells: readonly { value: string; label: string }[];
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
  availability: "Immediate (Full-Time / Apprenticeship)",
  education: "QQI L5 Cloud · 589/625 CAO",
  status: "Open to work & internships",
  focus: ".NET · TypeScript · Python · Cloud",
  awards: "2nd National AI · Infomatrix Silver",
  coreStack: "C#, Python, TypeScript, Next.js, PostgreSQL",
  terminalStack: "C# / .NET · TypeScript · Python · PostgreSQL · Azure",
  email: "dentef767@gmail.com",
  githubUrl: "https://github.com/Denys1209",
  githubDisplay: "github.com/Denys1209",
  linkedinUrl: "https://www.linkedin.com/in/denys-ilchenko-dev/",
  linkedinDisplay: "linkedin.com/in/denys-ilchenko-dev",
  tagline:
    "Junior Software Engineer in Ireland. I build ASP.NET Core and TypeScript web apps alongside local Python/gRPC AI tools.",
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
        "SQL Server",
        "REST / SSE",
      ],
    },
    {
      category: "Frontend",
      items: ["TypeScript", "Next.js", "React", "Tailwind CSS"],
    },
    {
      category: "AI & ML",
      items: [
        "LLM Integration",
        "AI Agents / Tool Use",
        "RAG / Vector Search (ChromaDB)",
        "AI-Assisted Development",
        "PyTorch / TFLite",
      ],
    },
    {
      category: "Cloud & Tooling",
      items: [
        "Microsoft Azure",
        "Docker",
        "xUnit / Testcontainers",
        "GitHub Actions",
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
    statusLabel: "Completed",
    statusTone: "completed",
    description: [
      {
        text: "Private local AI chat app for text and images. A Next.js client streams over SSE from an ASP.NET Core 9 and PostgreSQL API, which talks to a Python gRPC server running Gemma 4 locally.",
      },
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
      type: "image",
      frameTitle: "ai-chat · live capture",
      frameMeta: "100% local · Gemma 4",
      src: "projects/ai-chat/chat-ui.webp",
      alt: "Local AI Web Chat Next.js interface displaying a live Gemma 4 response on gRPC streaming vs REST APIs",
      width: 1024,
      height: 640,
      isLcp: true,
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
        text: "Flutter and Firebase mobile app for pinning local pollution spots on a shared map, uploading photos, and organizing community cleanups (4 national awards).",
      },
    ],
    stackPills: ["Flutter", "Dart", "Firebase", "Google Maps"],
    visualPreview: {
      type: "metrics",
      frameTitle: "awards & impact",
      frameMeta: "Flutter · Firebase",
      cells: [
        { value: "Silver", label: "Infomatrix UA" },
        { value: "4th", label: "ISEF Ukraine" },
        { value: "Bronze", label: "Genius Olympiad" },
      ],
    },
    footerLinks: [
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
    statusLabel: "Completed",
    statusTone: "completed",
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
      type: "image",
      frameTitle: "ai-agent · live run",
      frameMeta: "gRPC · ChromaDB",
      src: "projects/ai-agent/agent-demo.gif",
      alt: "Animated terminal session of Local AI Code Agent running list_files and ChromaDB semantic_search over local Gemma 4 gRPC",
      width: 960,
      height: 560,
    },
    footerLinks: [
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
      type: "image",
      frameTitle: "AnytourApi.WebApi · Swagger",
      frameMeta: "32 Controllers · 100+ Tests",
      src: "projects/diplom-web-api/swagger-overview.webp",
      alt: "OpenAPI 3.0 Swagger UI for AnytourApi.WebApi v1 showing versioned ASP.NET Core 8 REST endpoints",
      width: 1024,
      height: 640,
    },
    footerLinks: [
      {
        label: "[api ↗]",
        href: "https://github.com/Diplom-2024-step/DiplomWebApi",
        external: true,
      },
      {
        label: "[web ↗]",
        href: "https://github.com/Diplom-2024-step/diplom-website",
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
      frameTitle: "dataset & architecture",
      frameMeta: "8 TFLite CNNs",
      cells: [
        { value: "6,000", label: "Kaggle Images" },
        { value: "8 Binary", label: "CNN Classifiers" },
        { value: "Offline", label: "On-Device TFLite" },
      ],
    },
    footerLinks: [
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
