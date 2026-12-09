import Command, { type TerminalContext } from "./command";

export default class PwdCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("pwd", "print working directory", terminal);
  }

  public execute(_args: string[]): void {
    const displayPath =
      this.terminal.cwd === "/" ? "~" : `~${this.terminal.cwd}`;
    this.terminal.print(displayPath);
    this.terminal.announce?.(displayPath);
  }
}
