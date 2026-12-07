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

export interface ProjectOverride {
  title?: string;
  stack: string;
  featured?: "primary" | "secondary";
  order: number;
}

export const PROFILE: DeveloperProfile = {
  name: "Denys Ilchenko",
  role: "Software Developer (Full-Stack & Cloud)",
  location: "Co. Mayo, Ireland (Remote / Relocation)",
  status: "Open to work & internships",
  focus: "Cloud Computing & Software Architecture",
  coreStack: "C#, Python, TypeScript, Next.js, Flutter",
  terminalStack: "C# / .NET · TypeScript · Python · Flutter · PostgreSQL · Azure",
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
    "#262c36",
    "#f85149",
    "#3fb950",
    "#d29922",
    "#58a6ff",
    "#bc8cff",
    "#39c5cf",
    "#e6edf3",
  ],
};

export const PROJECT_REPOS: Record<string, string> = {
  "ai-chat": "https://github.com/Denys1209/AI-web-chat",
  "skin-cancer-detection": "https://github.com/Denys1209/Cancer-Detection",
  "eco-instagram": "https://github.com/Denys1209/EcoInstagram",
  "ai-agent": "https://github.com/Denys1209/ai-agent",
  "diplom-web-api": "https://github.com/Diplom-2024-step/DiplomWebApi",
  "diplom-website": "https://github.com/Diplom-2024-step/diplom-website",
  "quote-craft": "https://github.com/Denys1209/QuoteCraft",
  "web-api-for-hikka": "https://github.com/Hikka-to/WebApiForHikka",
};

export const PROJECT_OVERRIDES: Record<string, ProjectOverride> = {
  "ai-chat": {
    stack: "C# · Python · Next.js",
    featured: "secondary",
    order: 0,
  },
  "skin-cancer-detection": {
    title: "AI-Powered Skin Cancer Detection",
    stack: "Flutter · AI/ML",
    order: 1,
  },
  "eco-instagram": {
    title: "EcoInstagram — Pollution Mapping",
    stack: "Flutter · Firebase",
    order: 2,
  },
  "ai-agent": {
    title: "Local AI Code Agent",
    stack: "Python · gRPC",
    order: 3,
  },
  "diplom-web-api": {
    stack: ".NET 8",
    order: 4,
  },
  "diplom-website": {
    stack: "Next.js · TS",
    order: 5,
  },
  "quote-craft": {
    stack: "Next.js · HeroUI",
    order: 6,
  },
  "web-api-for-hikka": {
    title: "Hikka-to Web API",
    stack: ".NET 8",
    order: 7,
  },
};
