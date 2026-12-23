import { PROFILE } from "../data/profile";
import Command, { type TerminalContext } from "./command";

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

    for (const group of PROFILE.skills) {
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
