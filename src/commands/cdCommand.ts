import Command, { type TerminalContext } from "./command";

export default class CdCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("cd", "move to a different directory", terminal);
  }

  public execute(args: string[]): void {
    const input = args[0] ?? "/";
    const target = this.terminal.fileSystem.resolve(this.terminal.cwd, input);

    if (this.terminal.fileSystem.isFile(target)) {
      this.terminal.leaveError(`cd: ${input}: Not a directory`);
      return;
    }

    if (!this.terminal.fileSystem.isDir(target)) {
      this.terminal.leaveError(`cd: ${input}: No such file or directory`);
      return;
    }

    this.terminal.cwd = target;
  }
}
