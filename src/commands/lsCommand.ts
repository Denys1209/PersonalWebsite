import type TerminalView from "../views/terminalView";
import Command from "./command";



export default class LsCommand extends Command 
{

    constructor(terminal: TerminalView)
    {
        super("ls", "list directory contents", terminal);
    }

    public execute(args: string[]): void {
        const input = args[0];
        const target = input
            ? this.terminal.fileSystem.resolve(this.terminal.cwd, input)
            : this.terminal.cwd;

        if (this.terminal.fileSystem.isFile(target)) {
            this.terminal.print(input ?? target);
            return;
        }

        if (!this.terminal.fileSystem.isDir(target)) {
            this.terminal.leaveError(`ls: ${input}: No such file or directory`);
            return;
        }

        const contentDiv = document.createElement("div");

        const content: string[] = this.terminal.fileSystem.list(target);

        content.forEach((value: string) =>
        {
            const newDiv = document.createElement("div");

            const textElement = document.createElement("p");

            textElement.textContent = `${value}`;

            newDiv.append(textElement);
            contentDiv.append(newDiv);
        });

        this.terminal.leaveMessageInTerminal(contentDiv);
    }

}