import Command, { type TerminalContext } from "./command";

export default class PwdCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("pwd", "print working directory", terminal);
  }

  public execute(_args: string[]): void {
    this.terminal.print(this.terminal.cwd);
    this.terminal.announce?.(this.terminal.cwd);
  }
}
