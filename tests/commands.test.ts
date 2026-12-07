// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";
import CatCommand from "../src/commands/catCommand";
import CdCommand from "../src/commands/cdCommand";
import ClearCommand from "../src/commands/clearCommand";
import type Command from "../src/commands/command";
import type { TerminalContext } from "../src/commands/command";
import ExitCommand from "../src/commands/exitCommand";
import HelpCommand from "../src/commands/helpCommand";
import LsCommand from "../src/commands/lsCommand";
import PwdCommand from "../src/commands/pwdCommand";
import WhoamiCommand from "../src/commands/whoamiCommand";
import { PROFILE } from "../src/data/profile";
import { VirtualFS } from "../src/virtualFS";

const FIXTURE_ENTRIES: Record<string, string> = {
  "./content/read.md": "# Welcome\n\nPortfolio root document.",
  "./content/projects/alpha/read.md":
    "# Alpha Project\n\nBuilt with **TypeScript**.",
  "./content/projects/beta/read.md": "# Beta Project\n\nSecond project readme.",
  "./content/projects/beta/notes.md": "Notes for beta.",
};

interface MockTerminal {
  ctx: TerminalContext;
  errors: string[];
  prints: string[];
  messages: HTMLElement[];
  announcements: string[];
  clearAllText: ReturnType<typeof vi.fn>;
  exitToNormalView: ReturnType<typeof vi.fn>;
  runCommand: ReturnType<typeof vi.fn>;
}

function createMockTerminal(initialCwd = "/"): MockTerminal {
  const fileSystem = new VirtualFS(FIXTURE_ENTRIES);
  const errors: string[] = [];
  const prints: string[] = [];
  const messages: HTMLElement[] = [];
  const announcements: string[] = [];
  const clearAllText = vi.fn();
  const exitToNormalView = vi.fn();
  const runCommand = vi.fn().mockResolvedValue(undefined);

  const ctx: TerminalContext = {
    fileSystem,
    cwd: initialCwd,
    leaveError: (text) => {
      errors.push(text);
    },
    print: (text) => {
      prints.push(text);
    },
    leaveMessageInTerminal: (node) => {
      messages.push(node);
    },
    clearAllText,
    exitToNormalView,
    runCommand,
    announce: (message) => {
      announcements.push(message);
    },
  };

  return {
    ctx,
    errors,
    prints,
    messages,
    announcements,
    clearAllText,
    exitToNormalView,
    runCommand,
  };
}

describe("LsCommand", () => {
  it("lists default cwd entries and wires clickable buttons with absolute paths", () => {
    const mock = createMockTerminal("/");
    const ls = new LsCommand(mock.ctx);

    ls.execute([]);

    expect(mock.errors).toEqual([]);
    expect(mock.messages).toHaveLength(1);
    const buttons = Array.from(
      mock.messages[0].querySelectorAll<HTMLButtonElement>(
        "button.terminal-ls-item",
      ),
    );
    expect(buttons.map((b) => b.textContent)).toEqual(["projects/", "read.md"]);
    expect(buttons[0].classList.contains("terminal-ls-dir")).toBe(true);
    expect(buttons[1].classList.contains("terminal-ls-file")).toBe(true);

    buttons[0].click();
    buttons[1].click();
    expect(mock.runCommand).toHaveBeenNthCalledWith(1, "cd /projects");
    expect(mock.runCommand).toHaveBeenNthCalledWith(2, "cat /read.md");
  });

  it("lists an explicit directory path and uses absolute paths on entry buttons", () => {
    const mock = createMockTerminal("/");
    const ls = new LsCommand(mock.ctx);

    ls.execute(["projects/beta"]);

    expect(mock.errors).toEqual([]);
    expect(mock.messages).toHaveLength(1);
    const buttons = Array.from(
      mock.messages[0].querySelectorAll<HTMLButtonElement>("button"),
    );
    expect(buttons.map((b) => b.textContent)).toEqual(["notes.md", "read.md"]);

    buttons[0].click();
    expect(mock.runCommand).toHaveBeenCalledWith("cat /projects/beta/notes.md");
  });

  it("lists a single file when passed a file path and wires cat with absolute path", () => {
    const mock = createMockTerminal("/projects");
    const ls = new LsCommand(mock.ctx);

    ls.execute(["alpha/read.md"]);

    expect(mock.errors).toEqual([]);
    expect(mock.messages).toHaveLength(1);
    const btn = mock.messages[0].querySelector<HTMLButtonElement>("button");
    expect(btn?.textContent).toBe("alpha/read.md");
    btn?.click();
    expect(mock.runCommand).toHaveBeenCalledWith("cat /projects/alpha/read.md");
  });

  it("ignores Unix flags such as -la and -l cleanly", () => {
    const mock = createMockTerminal("/");
    const ls = new LsCommand(mock.ctx);

    ls.execute(["-la"]);
    expect(mock.errors).toEqual([]);
    expect(
      Array.from(mock.messages[0].querySelectorAll("button")).map(
        (b) => b.textContent,
      ),
    ).toEqual(["projects/", "read.md"]);

    ls.execute(["-l", "projects"]);
    expect(mock.errors).toEqual([]);
    const buttons = Array.from(
      mock.messages[1].querySelectorAll<HTMLButtonElement>("button"),
    );
    expect(buttons.map((b) => b.textContent)).toEqual(["alpha/", "beta/"]);
    buttons[0].click();
    expect(mock.runCommand).toHaveBeenCalledWith("cd /projects/alpha");
  });

  it("reports an error when the target path does not exist", () => {
    const mock = createMockTerminal("/");
    const ls = new LsCommand(mock.ctx);

    ls.execute(["missing-dir"]);

    expect(mock.messages).toHaveLength(0);
    expect(mock.errors).toEqual(["ls: missing-dir: No such file or directory"]);
  });
});

describe("CdCommand", () => {
  it("navigates relative dirs, .., ~, ~/projects, and defaults to / with no args", () => {
    const mock = createMockTerminal("/");
    const cd = new CdCommand(mock.ctx);

    cd.execute(["projects"]);
    expect(mock.ctx.cwd).toBe("/projects");

    cd.execute(["alpha"]);
    expect(mock.ctx.cwd).toBe("/projects/alpha");

    cd.execute([".."]);
    expect(mock.ctx.cwd).toBe("/projects");

    cd.execute(["~"]);
    expect(mock.ctx.cwd).toBe("/");

    cd.execute(["~/projects"]);
    expect(mock.ctx.cwd).toBe("/projects");

    cd.execute([]);
    expect(mock.ctx.cwd).toBe("/");
    expect(mock.errors).toEqual([]);
  });

  it("reports an error when attempting to cd into a file", () => {
    const mock = createMockTerminal("/");
    const cd = new CdCommand(mock.ctx);

    cd.execute(["read.md"]);

    expect(mock.ctx.cwd).toBe("/");
    expect(mock.errors).toEqual(["cd: read.md: Not a directory"]);
  });

  it("reports an error when the target directory does not exist", () => {
    const mock = createMockTerminal("/projects");
    const cd = new CdCommand(mock.ctx);

    cd.execute(["does-not-exist"]);

    expect(mock.ctx.cwd).toBe("/projects");
    expect(mock.errors).toEqual([
      "cd: does-not-exist: No such file or directory",
    ]);
  });
});

describe("CatCommand", () => {
  it("renders a markdown file into the terminal and announces it", async () => {
    const mock = createMockTerminal("/projects/alpha");
    const cat = new CatCommand(mock.ctx);

    await cat.execute(["read.md"]);

    expect(mock.errors).toEqual([]);
    expect(mock.messages).toHaveLength(1);
    const rendered = mock.messages[0];
    expect(rendered.className).toBe("markdown");
    expect(rendered.querySelector("h1")?.textContent).toBe("Alpha Project");
    expect(rendered.querySelector("strong")?.textContent).toBe("TypeScript");
    expect(mock.announcements).toEqual(["Displayed /projects/alpha/read.md"]);
  });

  it("reports an error when no file argument is supplied", async () => {
    const mock = createMockTerminal("/");
    const cat = new CatCommand(mock.ctx);

    await cat.execute([]);

    expect(mock.messages).toHaveLength(0);
    expect(mock.errors).toEqual(["cat: missing file name"]);
  });

  it("reports an error when target is a directory", async () => {
    const mock = createMockTerminal("/");
    const cat = new CatCommand(mock.ctx);

    await cat.execute(["projects"]);

    expect(mock.messages).toHaveLength(0);
    expect(mock.errors).toEqual(["cat: projects: Is a directory"]);
  });

  it("reports an error when target file does not exist", async () => {
    const mock = createMockTerminal("/");
    const cat = new CatCommand(mock.ctx);

    await cat.execute(["nope.md"]);

    expect(mock.messages).toHaveLength(0);
    expect(mock.errors).toEqual(["cat: nope.md: No such file or directory"]);
  });
});

describe("PwdCommand", () => {
  it("prints and announces the current working directory", () => {
    const mock = createMockTerminal("/projects/beta");
    const pwd = new PwdCommand(mock.ctx);

    pwd.execute([]);

    expect(mock.prints).toEqual(["/projects/beta"]);
    expect(mock.announcements).toEqual(["/projects/beta"]);
  });
});

describe("WhoamiCommand", () => {
  it("renders the developer profile card with safe contact links", () => {
    const mock = createMockTerminal("/");
    const whoami = new WhoamiCommand(mock.ctx);

    whoami.execute([]);

    expect(mock.messages).toHaveLength(1);
    const card = mock.messages[0];
    expect(card.className).toBe("terminal-whoami");
    expect(card.querySelector(".terminal-whoami-name")?.textContent).toBe(
      PROFILE.name,
    );
    expect(card.querySelector(".terminal-whoami-role")?.textContent).toContain(
      PROFILE.role,
    );

    const links = Array.from(card.querySelectorAll("a"));
    expect(links).toHaveLength(2);
    expect(links[0].getAttribute("href")).toBe(`mailto:${PROFILE.email}`);
    expect(links[1].getAttribute("href")).toBe(PROFILE.githubUrl);
    expect(links[1].target).toBe("_blank");
    expect(links[1].rel).toBe("noopener noreferrer");
    expect(mock.announcements).toEqual(["Displayed developer profile"]);
  });
});

describe("HelpCommand", () => {
  it("lists every registered command with its description", () => {
    const mock = createMockTerminal("/");
    const ls = new LsCommand(mock.ctx);
    const pwd = new PwdCommand(mock.ctx);
    const clear = new ClearCommand(mock.ctx);
    const commands = new Map<string, Command>([
      [ls.name, ls],
      [pwd.name, pwd],
      [clear.name, clear],
    ]);
    const help = new HelpCommand(mock.ctx, commands);

    help.execute([]);

    expect(mock.messages).toHaveLength(1);
    const rows = Array.from(
      mock.messages[0].querySelectorAll(".terminal-help-row"),
    );
    expect(rows).toHaveLength(3);
    expect(
      rows.map((r) => [
        r.querySelector(".terminal-help-cmd")?.textContent,
        r.querySelector(".terminal-help-desc")?.textContent,
      ]),
    ).toEqual([
      ["ls", ls.description],
      ["pwd", pwd.description],
      ["clear", clear.description],
    ]);
    expect(mock.announcements).toEqual(["Listed 3 commands"]);
  });
});

describe("ClearCommand and ExitCommand", () => {
  it("ClearCommand calls clearAllText()", () => {
    const mock = createMockTerminal("/");
    const clear = new ClearCommand(mock.ctx);

    clear.execute([]);

    expect(mock.clearAllText).toHaveBeenCalledTimes(1);
  });

  it("ExitCommand calls exitToNormalView()", () => {
    const mock = createMockTerminal("/");
    const exit = new ExitCommand(mock.ctx);

    exit.execute([]);

    expect(mock.exitToNormalView).toHaveBeenCalledTimes(1);
  });
});
