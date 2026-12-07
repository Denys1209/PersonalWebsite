export interface DeveloperProfile {
  name: string;
  role: string;
  location: string;
  status: string;
  focus: string;
  coreStack: string;
  terminalStack: string;
  email: string;
  githubUrl: string;
  githubDisplay: string;
  tagline: string;
  asciiBanner: string;
  swatches: readonly string[];
}

export interface ProjectConfig {
  repo: string;
  tag: string;
  order: number;
  title?: string;
  summary?: string;
}

export const PROFILE: DeveloperProfile = {
  name: "Denys Ilchenko",
  role: "Software Developer (Full-Stack & Cloud)",
  location: "Co. Mayo, Ireland (Remote / Relocation)",
  status: "Open to work & internships",
  focus: "Cloud Computing & Software Architecture",
  coreStack: "C#, Python, TypeScript, Next.js, Flutter",
  terminalStack:
    "C# / .NET · TypeScript · Python · Flutter · PostgreSQL · Azure",
  email: "dentef767@gmail.com",
  githubUrl: "https://github.com/Denys1209",
  githubDisplay: "github.com/Denys1209",
  tagline:
    "Full-stack, mobile & cloud software developer — C#, Python, TypeScript, Next.js.",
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
};

export const PROJECTS: Record<string, ProjectConfig> = {
  "ai-chat": {
    repo: "https://github.com/Denys1209/AI-web-chat",
    tag: "C# · Python · Next.js",
    order: 0,
  },
  "skin-cancer-detection": {
    repo: "https://github.com/Denys1209/Cancer-Detection",
    title: "AI-Powered Skin Cancer Detection",
    tag: "Flutter · AI/ML",
    order: 1,
  },
  "eco-instagram": {
    repo: "https://github.com/Denys1209/EcoInstagram",
    title: "EcoInstagram — Pollution Mapping",
    tag: "Flutter · Firebase",
    order: 2,
  },
  "ai-agent": {
    repo: "https://github.com/Denys1209/ai-agent",
    title: "Local AI Code Agent",
    tag: "Python · gRPC",
    order: 3,
  },
  "diplom-web-api": {
    repo: "https://github.com/Diplom-2024-step/DiplomWebApi",
    tag: ".NET 8",
    order: 4,
  },
  "diplom-website": {
    repo: "https://github.com/Diplom-2024-step/diplom-website",
    tag: "Next.js · TS",
    order: 5,
  },
  "quote-craft": {
    repo: "https://github.com/Denys1209/QuoteCraft",
    tag: "Next.js · HeroUI",
    order: 6,
  },
  "web-api-for-hikka": {
    repo: "https://github.com/Hikka-to/WebApiForHikka",
    title: "Hikka-to Web API",
    tag: ".NET 8",
    order: 7,
  },
};
