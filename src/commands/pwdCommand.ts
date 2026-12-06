import type TerminalView from "../views/terminalView";
import Command from "./command";

export default class PwdCommand extends Command {
  constructor(terminal: TerminalView) {
    super("pwd", "print working directory", terminal);
  }

  public execute(_args: string[]): void {
    this.terminal.print(this.terminal.cwd);
  }
}
