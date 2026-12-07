import Command, { type TerminalContext } from "./command";

export default class ExitCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("exit", "switch back to normal view", terminal);
  }

  public execute(_args: string[]): void {
    this.terminal.exitToNormalView();
  }
}
