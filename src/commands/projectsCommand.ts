import { FEATURED_CATALOG, renderCatalogSection } from "./catalogHelper";
import Command, { type TerminalContext } from "./command";

export default class ProjectsCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("projects", "list 5 featured projects with quick actions", terminal);
  }

  public execute(_args: string[]): void {
    const wrap = document.createElement("div");
    wrap.className = "terminal-catalog";

    wrap.append(
      renderCatalogSection(this.terminal, {
        heading: "Featured Projects",
        subtitle: "~/projects · 5 flagship builds",
        entries: FEATURED_CATALOG,
        tone: "featured",
      }),
    );

    this.terminal.leaveMessageInTerminal(wrap);
    this.terminal.announce?.(
      `Listed ${FEATURED_CATALOG.length} featured projects`,
    );
  }
}
