import Command, { type TerminalContext } from "./command";

interface SkillGroup {
  category: string;
  items: readonly string[];
}

const DAILY_SKILLS: readonly SkillGroup[] = [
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
];

export default class SkillsCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("skills", "display trimmed daily-stack technical skills", terminal);
  }

  public execute(_args: string[]): void {
    const container = document.createElement("div");
    container.className = "terminal-skills";

    const header = document.createElement("div");
    header.className = "terminal-skills-header";
    header.textContent = "~/skills · daily stack";
    container.append(header);

    for (const group of DAILY_SKILLS) {
      const row = document.createElement("div");
      row.className = "terminal-skill-row";

      const cat = document.createElement("span");
      cat.className = "terminal-skill-cat";
      cat.textContent = `> ${group.category}`;

      const tags = document.createElement("div");
      tags.className = "terminal-skill-tags";
      for (const item of group.items) {
        const pill = document.createElement("span");
        pill.className = "terminal-skill-pill";
        pill.textContent = item;
        tags.append(pill);
      }

      row.append(cat, tags);
      container.append(row);
    }

    this.terminal.leaveMessageInTerminal(container);
    this.terminal.announce?.("Displayed technical skills matrix");
  }
}
