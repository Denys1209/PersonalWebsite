import type TerminalView from "../views/terminalView";
import Command from "./command";

interface ProfileField {
  label: string;
  value: string;
}

const PROFILE_FIELDS: ProfileField[] = [
  {
    label: "Location:",
    value: "Co. Mayo, Ireland (Open to Remote / Relocation)",
  },
  {
    label: "Status:",
    value: "Open to work & internships",
  },
  {
    label: "Stack:",
    value: "C# / .NET · TypeScript · Python · Flutter · PostgreSQL · Azure",
  },
];

export default class WhoamiCommand extends Command {
  constructor(terminal: TerminalView) {
    super("whoami", "display developer profile summary", terminal);
  }

  public execute(_args: string[]): void {
    const card = document.createElement("div");
    card.className = "terminal-whoami";

    const header = document.createElement("div");
    header.className = "terminal-whoami-header";

    const name = document.createElement("span");
    name.className = "terminal-whoami-name";
    name.textContent = "Denys Ilchenko";

    const role = document.createElement("span");
    role.className = "terminal-whoami-role";
    role.textContent = " — Software Developer (Full-Stack, Mobile & Cloud)";

    header.append(name, role);
    card.append(header);

    for (const field of PROFILE_FIELDS) {
      const row = document.createElement("div");
      row.className = "terminal-whoami-row";

      const label = document.createElement("span");
      label.className = "terminal-whoami-label";
      label.textContent = field.label;

      const value = document.createElement("span");
      value.className = "terminal-whoami-value";
      value.textContent = field.value;

      row.append(label, value);
      card.append(row);
    }

    const contactRow = document.createElement("div");
    contactRow.className = "terminal-whoami-row";

    const contactLabel = document.createElement("span");
    contactLabel.className = "terminal-whoami-label";
    contactLabel.textContent = "Contact:";

    const contactValue = document.createElement("span");
    contactValue.className = "terminal-whoami-value";

    const emailLink = document.createElement("a");
    emailLink.href = "mailto:dentef767@gmail.com";
    emailLink.textContent = "dentef767@gmail.com";

    const sep = document.createTextNode(" | ");

    const githubLink = document.createElement("a");
    githubLink.href = "https://github.com/Denys1209";
    githubLink.target = "_blank";
    githubLink.rel = "noopener noreferrer";
    githubLink.textContent = "https://github.com/Denys1209";

    contactValue.append(emailLink, sep, githubLink);
    contactRow.append(contactLabel, contactValue);
    card.append(contactRow);

    this.terminal.leaveMessageInTerminal(card);
  }
}
