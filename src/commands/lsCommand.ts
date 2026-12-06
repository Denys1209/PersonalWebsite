import type TerminalView from "../views/terminalView";
import Command from "./command";



export default class LsCommand extends Command 
{

    constructor(terminal: TerminalView)
    {
        super("ls", "tree", terminal);
    }

    public execute(_args: string[]): void {
        
        const contentDiv = document.createElement("div");

        const content: string[] =  this.terminal.fileSystem.list(this.terminal.cwd);

        content.forEach((value : string) => 
        {

            let newDiv = document.createElement("div");

            const textElement = document.createElement("p");

            textElement.textContent = `${value}`;


            newDiv.append(textElement);
            contentDiv.append(newDiv)
        })

        this.terminal.leaveMessageInTerminal(contentDiv);

    }

}