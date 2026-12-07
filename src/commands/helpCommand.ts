import Command, { type TerminalContext } from "./command";

export default class HelpCommand extends Command {
  private listOfAllCommands: Map<string, Command>;

  public constructor(
    terminal: TerminalContext,
    listOfAllCommands: Map<string, Command>,
  ) {
    super("help", "list all commands with their description", terminal);
    this.listOfAllCommands = listOfAllCommands;
  }

  public execute(_args: string[]): void {
    const contentDiv = document.createElement("div");
    contentDiv.className = "terminal-help";

    this.listOfAllCommands.forEach((value: Command) => {
      const row = document.createElement("div");
      row.className = "terminal-help-row";

      const cmd = document.createElement("span");
      cmd.className = "terminal-help-cmd";
      cmd.textContent = value.name;

      const desc = document.createElement("span");
      desc.className = "terminal-help-desc";
      desc.textContent = value.description;

      row.append(cmd, desc);
      contentDiv.append(row);
    });

    this.terminal.leaveMessageInTerminal(contentDiv);
    this.terminal.announce?.(`Listed ${this.listOfAllCommands.size} commands`);
  }
}
