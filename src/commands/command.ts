import type { VirtualFS } from "../virtualFS";

export interface TerminalContext {
  readonly fileSystem: VirtualFS;
  cwd: string;
  leaveError(text: string): void;
  print(text: string): void;
  leaveMessageInTerminal(node: HTMLElement): void;
  clearAllText(): void;
  exitToNormalView(): void;
  openRoute?(route: string): void;
  runCommand(text: string): Promise<void>;
  announce?(message: string): void;
}

export default abstract class Command {
  public name: string;

  public description: string;

  protected terminal: TerminalContext;

  constructor(name: string, description: string, terminal: TerminalContext) {
    this.name = name;

    this.description = description;

    this.terminal = terminal;
  }

  public abstract execute(args: string[]): void | Promise<void>;
}
