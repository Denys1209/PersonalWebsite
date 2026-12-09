import {
  ARCHIVE_CATALOG,
  EARLY_ROOTS_CATALOG,
  renderCatalogSection,
} from "./catalogHelper";
import Command, { type TerminalContext } from "./command";

export default class ArchiveCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("archive", "list archived builds and early roots", terminal);
  }

  public execute(_args: string[]): void {
    const wrap = document.createElement("div");
    wrap.className = "terminal-catalog";

    wrap.append(
      renderCatalogSection(this.terminal, {
        heading: "Archived & Companion Builds",
        subtitle: `~/archive · ${ARCHIVE_CATALOG.length} projects (2022–2026)`,
        entries: ARCHIVE_CATALOG,
        tone: "archive",
      }),
      renderCatalogSection(this.terminal, {
        heading: "Early Roots",
        subtitle: `~/archive/early-roots · ${EARLY_ROOTS_CATALOG.length} origins (2020–2021)`,
        entries: EARLY_ROOTS_CATALOG,
        tone: "roots",
      }),
    );

    this.terminal.leaveMessageInTerminal(wrap);
    this.terminal.announce?.(
      `Listed ${ARCHIVE_CATALOG.length} archived builds and ${EARLY_ROOTS_CATALOG.length} early roots`,
    );
  }
}
