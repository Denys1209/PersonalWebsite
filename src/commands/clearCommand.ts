import Command, { type TerminalContext } from "./command";

export default class ClearCommand extends Command {
  constructor(terminal: TerminalContext) {
    super("clear", "clear the terminal from previous command", terminal);
  }

  public execute(_args: string[]): void {
    this.terminal.clearAllText();
  }
}
