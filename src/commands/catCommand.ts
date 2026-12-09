import { renderMarkdown } from "../lib/markdown";
import { renderMermaid } from "../lib/mermaid";
import Command, { type TerminalContext } from "./command";
import { createCvCard } from "./cvHelper";

export default class CatCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("cat", "display file information", terminal);
  }

  public async execute(args: string[]): Promise<void> {
    if (!args[0]) {
      this.terminal.leaveError("cat: missing file name");
      return;
    }

    const path = this.terminal.fileSystem.resolve(this.terminal.cwd, args[0]);

    if (this.terminal.fileSystem.isDir(path)) {
      this.terminal.leaveError(`cat: ${args[0]}: Is a directory`);
      return;
    }

    if (!this.terminal.fileSystem.isFile(path)) {
      this.terminal.leaveError(`cat: ${args[0]}: No such file or directory`);
      return;
    }

    if (path === "/cv.pdf") {
      const card = createCvCard({
        title: "cv.pdf — Curriculum Vitae (PDF)",
        detail:
          "Binary PDF document. Click below to download or run 'cv' to start immediately.",
        linkLabel: "Download cv.pdf",
      });
      this.terminal.leaveMessageInTerminal(card);
      this.terminal.announce?.("Displayed cv.pdf download card");
      return;
    }

    const content = this.terminal.fileSystem.read(path);
    if (content === undefined) {
      this.terminal.leaveError(`cat: ${args[0]}: No such file or directory`);
      return;
    }

    const el = await renderMarkdown(content);
    this.terminal.leaveMessageInTerminal(el);
    await renderMermaid(el);
    this.terminal.announce?.(`Displayed ${path}`);
  }
}
