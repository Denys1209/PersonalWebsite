import type TerminalView from "../views/terminalView";
import Command from "./command";

export default class ExitCommand extends Command {
  constructor(terminal: TerminalView) {
    super("exit", "switch back to normal view", terminal);
  }

  public execute(_args: string[]): void {
    this.terminal.exitToNormalView();
  }
}
