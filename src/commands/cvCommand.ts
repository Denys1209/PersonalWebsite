import { CV_VARIANTS, type CvVariant } from "../data/cv";
import Command, { type TerminalContext } from "./command";
import { createCvCard, triggerCvDownload } from "./cvHelper";

export default class CvCommand extends Command {
  constructor(terminal: TerminalContext) {
    super(
      "cv",
      "download curriculum vitae (use --extended for 2-page)",
      terminal,
    );
  }

  public execute(args: string[]): void {
    let variant: CvVariant = "tech";

    if (args.length > 0) {
      const flag = args[0].toLowerCase();
      if (flag === "--extended" || flag === "-e" || flag === "extended") {
        variant = "extended";
      } else if (flag === "--tech" || flag === "tech") {
        variant = "tech";
      } else {
        this.terminal.leaveError(
          `cv: unknown option '${args[0]}' (usage: cv [--extended])`,
        );
        return;
      }
    }

    const doc = CV_VARIANTS[variant];
    triggerCvDownload(variant);

    const card = createCvCard({
      variant,
      title: `${doc.filename} — Denys Ilchenko (${doc.shortLabel})`,
      detail: `Download started for ${doc.filename}. Click below to download again or open in the CV viewer.`,
      linkLabel: doc.filename,
    });

    this.terminal.leaveMessageInTerminal(card);
    this.terminal.announce?.(`Downloading ${doc.filename}`);
  }
}
