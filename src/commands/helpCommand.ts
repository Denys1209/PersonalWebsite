
import type TerminalView from "../views/terminalView";
import Command from "./command";


export default class HelpCommand extends Command 
{
    private listOfAllCommands : Map<string, Command>;


    public constructor(terminal: TerminalView, listOfAllCommands: Map<string, Command>)
    {
        super("help", "list all commands with their description", terminal);
        this.listOfAllCommands = listOfAllCommands;
    }



    public execute(_args: string[]): void {
        let contentDiv = document.createElement("div");

        this.listOfAllCommands.forEach((value : Command) => 
            {

                let newDiv = document.createElement("div");

                const textElement = document.createElement("p");

                textElement.textContent = `${value.name} - ${value.description}`;


                newDiv.append(textElement);
                contentDiv.append(newDiv)
            })

        this.terminal.leaveMessageInTerminal(contentDiv);
    }

}