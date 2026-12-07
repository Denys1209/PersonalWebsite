import Command, { type TerminalContext } from "./command";

export default class LsCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("ls", "list directory contents", terminal);
  }

  private createEntryButton(
    label: string,
    isDir: boolean,
    commandTarget: string,
  ): HTMLButtonElement {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `terminal-ls-item ${isDir ? "terminal-ls-dir" : "terminal-ls-file"}`;
    btn.textContent = label;
    btn.title = isDir ? `cd ${commandTarget}` : `cat ${commandTarget}`;

    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      void this.terminal.runCommand(
        isDir ? `cd ${commandTarget}` : `cat ${commandTarget}`,
      );
    });

    return btn;
  }

  public execute(args: string[]): void {
    const pathArgs = args.filter((arg) => !arg.startsWith("-"));
    const input = pathArgs[0];
    const target = input
      ? this.terminal.fileSystem.resolve(this.terminal.cwd, input)
      : this.terminal.cwd;

    if (this.terminal.fileSystem.isFile(target)) {
      const contentDiv = document.createElement("div");
      contentDiv.className = "terminal-ls";
      const display = input ?? target;
      contentDiv.append(this.createEntryButton(display, false, target));
      this.terminal.leaveMessageInTerminal(contentDiv);
      this.terminal.announce?.(`Listed ${target}`);
      return;
    }

    if (!this.terminal.fileSystem.isDir(target)) {
      this.terminal.leaveError(`ls: ${input}: No such file or directory`);
      return;
    }

    const contentDiv = document.createElement("div");
    contentDiv.className = "terminal-ls";

    const content: string[] = this.terminal.fileSystem.list(target);

    content.forEach((value: string) => {
      const isDir = value.endsWith("/");
      const clean = isDir ? value.slice(0, -1) : value;
      const commandTarget = this.terminal.fileSystem.join(target, clean);

      contentDiv.append(this.createEntryButton(value, isDir, commandTarget));
    });

    this.terminal.leaveMessageInTerminal(contentDiv);
    this.terminal.announce?.(`Listed ${content.length} items in ${target}`);
  }
}
