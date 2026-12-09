import { PROFILE } from "../data/profile";
import Command, { type TerminalContext } from "./command";

interface ProfileField {
  label: string;
  value: string;
}

const PROFILE_FIELDS: ProfileField[] = [
  {
    label: "Location:",
    value: PROFILE.location,
  },
  {
    label: "Status:",
    value: PROFILE.status,
  },
  {
    label: "Stack:",
    value: PROFILE.terminalStack,
  },
];

export default class WhoamiCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("whoami", "display developer profile summary", terminal);
  }

  public execute(_args: string[]): void {
    const card = document.createElement("div");
    card.className = "terminal-whoami";

    const header = document.createElement("div");
    header.className = "terminal-whoami-header";

    const name = document.createElement("span");
    name.className = "terminal-whoami-name";
    name.textContent = PROFILE.name;

    const role = document.createElement("span");
    role.className = "terminal-whoami-role";
    role.textContent = ` — ${PROFILE.role}`;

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
    emailLink.href = `mailto:${PROFILE.email}`;
    emailLink.textContent = PROFILE.email;

    const sep = document.createTextNode(" | ");

    const githubLink = document.createElement("a");
    githubLink.href = PROFILE.githubUrl;
    githubLink.target = "_blank";
    githubLink.rel = "noopener noreferrer";
    githubLink.textContent = PROFILE.githubDisplay;

    const sep2 = document.createTextNode(" | ");

    const linkedinLink = document.createElement("a");
    linkedinLink.href = PROFILE.linkedinUrl;
    linkedinLink.target = "_blank";
    linkedinLink.rel = "noopener noreferrer";
    linkedinLink.textContent = "LinkedIn";

    contactValue.append(emailLink, sep, githubLink, sep2, linkedinLink);
    contactRow.append(contactLabel, contactValue);
    card.append(contactRow);

    this.terminal.leaveMessageInTerminal(card);
    this.terminal.announce?.("Displayed developer profile");
  }
}
