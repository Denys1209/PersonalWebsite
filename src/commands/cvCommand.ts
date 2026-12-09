import Command, { type TerminalContext } from "./command";
import { createCvCard, triggerCvDownload } from "./cvHelper";

export default class CvCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("cv", "download curriculum vitae (cv.pdf)", terminal);
  }

  public execute(_args: string[]): void {
    triggerCvDownload();

    const card = createCvCard({
      title: "cv.pdf — Denys Ilchenko",
      detail:
        "Download started for cv.pdf. Click below if your browser blocked the automatic download.",
      linkLabel: "cv.pdf",
    });

    this.terminal.leaveMessageInTerminal(card);
    this.terminal.announce?.("Downloading cv.pdf");
  }
}
