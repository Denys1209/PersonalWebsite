import { CV_VARIANTS } from "../data/cv";
import Command, { type TerminalContext } from "./command";
import { createCvCard } from "./cvHelper";

export default class OpenCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("open", "open a file in normal view (e.g. open cv.pdf)", terminal);
  }

  public execute(args: string[]): void {
    if (!args[0]) {
      this.terminal.leaveError(
        "open: missing file name (try 'open cv.pdf' or 'open cv-extended.pdf')",
      );
      return;
    }

    const path = this.terminal.fileSystem.resolve(this.terminal.cwd, args[0]);

    if (path === "/cv.pdf" || path === "/cv-extended.pdf") {
      const variant = path === "/cv-extended.pdf" ? "extended" : "tech";
      const doc = CV_VARIANTS[variant];
      this.terminal.announce?.(`Opening ${doc.filename} in CV viewer`);
      if (this.terminal.openRoute) {
        this.terminal.openRoute(doc.hash);
        return;
      }
      const card = createCvCard({
        variant,
        title: `${doc.filename} — Denys Ilchenko (${doc.shortLabel})`,
        detail: `Open ${doc.shortLabel} in viewer or download directly.`,
        linkLabel: doc.filename,
      });
      this.terminal.leaveMessageInTerminal(card);
      return;
    }

    if (
      !this.terminal.fileSystem.isFile(path) &&
      !this.terminal.fileSystem.isDir(path)
    ) {
      this.terminal.leaveError(`open: ${args[0]}: No such file or directory`);
      return;
    }

    this.terminal.announce?.(`Opening ${path}`);
    if (this.terminal.openRoute) {
      this.terminal.openRoute(path);
    } else {
      this.terminal.print(`Open #${path}`);
    }
  }
}
