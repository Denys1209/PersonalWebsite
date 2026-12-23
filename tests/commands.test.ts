// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../src/app";
import ArchiveCommand from "../src/commands/archiveCommand";
import CatCommand from "../src/commands/catCommand";
import CdCommand from "../src/commands/cdCommand";
import ClearCommand from "../src/commands/clearCommand";
import type Command from "../src/commands/command";
import type { TerminalContext } from "../src/commands/command";
import CvCommand from "../src/commands/cvCommand";
import ExitCommand from "../src/commands/exitCommand";
import HelpCommand from "../src/commands/helpCommand";
import LsCommand from "../src/commands/lsCommand";
import ProjectsCommand from "../src/commands/projectsCommand";
import PwdCommand from "../src/commands/pwdCommand";
import SkillsCommand from "../src/commands/skillsCommand";
import WhoamiCommand from "../src/commands/whoamiCommand";
import { PROFILE } from "../src/data/profile";
import TerminalView from "../src/views/terminalView";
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

function createMockTerminal(
  initialCwd = "/",
  fileSystem = new VirtualFS(FIXTURE_ENTRIES),
): MockTerminal {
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

  it("renders a clickable Download cv.pdf terminal card for ~/cv.pdf", async () => {
    const mock = createMockTerminal("/", new VirtualFS());
    const cat = new CatCommand(mock.ctx);

    await cat.execute(["~/cv.pdf"]);

    expect(mock.errors).toEqual([]);
    expect(mock.messages).toHaveLength(1);
    const card = mock.messages[0];
    expect(card.className).toBe("terminal-cv");
    const link = card.querySelector<HTMLAnchorElement>("a.terminal-cv-link");
    expect(link).not.toBeNull();
    expect(link?.download).toBe("cv.pdf");
    expect(link?.textContent).toContain("Download cv.pdf");
    expect(mock.announcements).toEqual(["Displayed cv.pdf download card"]);
  });

  it("displays ~/README.md from default portfolio content", async () => {
    const mock = createMockTerminal("/", new VirtualFS());
    const cat = new CatCommand(mock.ctx);

    await cat.execute(["~/README.md"]);

    expect(mock.errors).toEqual([]);
    expect(mock.messages).toHaveLength(1);
    expect(mock.messages[0].className).toBe("markdown");
    expect(mock.announcements).toEqual(["Displayed /README.md"]);
  });
});

describe("PwdCommand", () => {
  it("prints and announces ~ at root", () => {
    const mock = createMockTerminal("/");
    const pwd = new PwdCommand(mock.ctx);

    pwd.execute([]);

    expect(mock.prints).toEqual(["~"]);
    expect(mock.announcements).toEqual(["~"]);
  });

  it("prints and announces ~/<subdir> for subdirectories", () => {
    const mock = createMockTerminal("/projects/beta");
    const pwd = new PwdCommand(mock.ctx);

    pwd.execute([]);

    expect(mock.prints).toEqual(["~/projects/beta"]);
    expect(mock.announcements).toEqual(["~/projects/beta"]);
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
    expect(links).toHaveLength(3);
    expect(links[0].getAttribute("href")).toBe(`mailto:${PROFILE.email}`);
    expect(links[1].getAttribute("href")).toBe(PROFILE.githubUrl);
    expect(links[1].target).toBe("_blank");
    expect(links[1].rel).toBe("noopener noreferrer");
    expect(links[2].getAttribute("href")).toBe(PROFILE.linkedinUrl);
    expect(links[2].target).toBe("_blank");
    expect(links[2].rel).toBe("noopener noreferrer");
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

describe("CvCommand, SkillsCommand, ProjectsCommand, ArchiveCommand", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("CvCommand triggers cv.pdf download and renders clickable [↓] cv.pdf link", () => {
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    const mock = createMockTerminal("/");
    const cv = new CvCommand(mock.ctx);

    cv.execute([]);

    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(mock.messages).toHaveLength(1);
    const card = mock.messages[0];
    expect(card.className).toBe("terminal-cv");
    const link = card.querySelector<HTMLAnchorElement>("a.terminal-cv-link");
    expect(link).not.toBeNull();
    expect(link?.download).toBe("cv.pdf");
    expect(link?.textContent).toContain("[↓] cv.pdf");
    expect(mock.announcements).toEqual(["Downloading cv.pdf"]);
  });

  it("SkillsCommand outputs the trimmed daily-stack matrix without MS SQL Server", () => {
    const mock = createMockTerminal("/");
    const skills = new SkillsCommand(mock.ctx);

    skills.execute([]);

    expect(mock.messages).toHaveLength(1);
    const card = mock.messages[0];
    expect(card.className).toBe("terminal-skills");
    const text = card.textContent ?? "";
    expect(text).toContain("Backend & Systems");
    expect(text).toContain("Frontend");
    expect(text).toContain("AI & ML");
    expect(text).toContain("LLM Integration");
    expect(text).toContain("AI Agents / Tool Use");
    expect(text).toContain("Cloud & Tooling");
    expect(text).toContain("Microsoft Azure");
    expect(text).not.toContain("MS SQL Server");
    expect(mock.announcements).toEqual(["Displayed technical skills matrix"]);
  });

  it("ProjectsCommand lists the 5 featured projects with clickable cd, cat, and repo actions", () => {
    const mock = createMockTerminal("/");
    const projects = new ProjectsCommand(mock.ctx);

    projects.execute([]);

    expect(mock.messages).toHaveLength(1);
    const wrap = mock.messages[0];
    const items = Array.from(wrap.querySelectorAll(".terminal-catalog-item"));
    expect(items).toHaveLength(5);
    expect(wrap.textContent).not.toContain("Denys1209/lang");

    const firstButtons = Array.from(
      items[0].querySelectorAll<HTMLButtonElement>(
        "button.terminal-action-btn",
      ),
    );
    expect(firstButtons).toHaveLength(2);
    firstButtons[0].click();
    firstButtons[1].click();
    expect(mock.runCommand).toHaveBeenNthCalledWith(1, "cd ~/projects/ai-chat");
    expect(mock.runCommand).toHaveBeenNthCalledWith(
      2,
      "cat ~/projects/ai-chat/read.md",
    );

    const repoLink = items[0].querySelector<HTMLAnchorElement>(
      "a.terminal-action-link",
    );
    expect(repoLink?.href).toBe("https://github.com/Denys1209/AI-web-chat");
    expect(repoLink?.target).toBe("_blank");
    expect(repoLink?.rel).toBe("noopener noreferrer");
  });

  it("ArchiveCommand lists 6 archived builds and 3 early roots without quote-craft live link", () => {
    const mock = createMockTerminal("/");
    const archive = new ArchiveCommand(mock.ctx);

    archive.execute([]);

    expect(mock.messages).toHaveLength(1);
    const wrap = mock.messages[0];
    const sections = Array.from(
      wrap.querySelectorAll(".terminal-catalog-section"),
    );
    expect(sections).toHaveLength(2);

    const archivedItems = sections[0].querySelectorAll(
      ".terminal-catalog-item",
    );
    const rootsItems = sections[1].querySelectorAll(".terminal-catalog-item");
    expect(archivedItems).toHaveLength(6);
    expect(rootsItems).toHaveLength(3);

    expect(wrap.textContent).not.toContain("quote-craft-omega.vercel.app");
    expect(wrap.textContent).not.toContain("Denys1209/lang");

    const rootBtn = rootsItems[0].querySelector<HTMLButtonElement>(
      "button.terminal-action-btn",
    );
    rootBtn?.click();
    expect(mock.runCommand).toHaveBeenCalledWith(
      "cd ~/archive/early-roots/artificial-life",
    );
  });
});

describe("TerminalView interactions and shortcuts", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  function createMountedTerminalView() {
    const fs = new VirtualFS();
    const setMode = vi.fn();
    const navigate = vi.fn();
    const app = {
      fs,
      setMode,
      navigate,
    } as unknown as App;

    const root = document.createElement("div");
    document.body.append(root);
    const view = new TerminalView(app);
    view.mount(root);
    return { view, root, setMode, navigate };
  }

  it("exits to normal view when clicking the statusbar exit button", () => {
    const { root, setMode } = createMountedTerminalView();
    const exitBtn = root.querySelector<HTMLButtonElement>(
      "button.tui-status-exit",
    );
    expect(exitBtn).not.toBeNull();
    expect(exitBtn?.getAttribute("aria-label")).toBe("Exit terminal view");

    exitBtn?.click();
    expect(setMode).toHaveBeenCalledWith("normal");
  });

  it("exits on Escape or backtick (`) while terminal input is focused, without exiting on ~", () => {
    const { root, setMode } = createMountedTerminalView();
    const input = root.querySelector<HTMLInputElement>("input.terminal-input");
    expect(input).not.toBeNull();

    input?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "~", shiftKey: true, bubbles: true }),
    );
    expect(setMode).not.toHaveBeenCalled();

    input?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "`",
        ctrlKey: true,
        bubbles: true,
      }),
    );
    expect(setMode).not.toHaveBeenCalled();

    input?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "`",
        isComposing: true,
        bubbles: true,
      }),
    );
    expect(setMode).not.toHaveBeenCalled();

    input?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(setMode).toHaveBeenCalledTimes(1);
    expect(setMode).toHaveBeenCalledWith("normal");

    input?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "`", bubbles: true }),
    );
    expect(setMode).toHaveBeenCalledTimes(2);
  });

  it("exits on document Escape when no modal dialog is open and cleans up on unmount", () => {
    const { view, setMode } = createMountedTerminalView();

    const dialog = document.createElement("dialog");
    dialog.setAttribute("open", "");
    document.body.append(dialog);

    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(setMode).not.toHaveBeenCalled();

    dialog.remove();
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(setMode).toHaveBeenCalledTimes(1);
    expect(setMode).toHaveBeenCalledWith("normal");

    view.unmount();
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(setMode).toHaveBeenCalledTimes(1);
  });

  it("autocompletes new commands and ~/archive paths on Tab", () => {
    const { root } = createMountedTerminalView();
    const input = root.querySelector<HTMLInputElement>("input.terminal-input");
    expect(input).not.toBeNull();
    if (!input) return;

    for (const [partial, expected] of [
      ["sk", "skills"],
      ["pr", "projects"],
      ["ar", "archive"],
      ["cv", "cv"],
      ["cd ~/ar", "cd ~/archive/"],
      ["cd ~/archive/ear", "cd ~/archive/early-roots/"],
      [
        "cd ~/archive/early-roots/tr",
        "cd ~/archive/early-roots/tropico-console/",
      ],
    ]) {
      input.value = partial;
      input.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Tab", bubbles: true }),
      );
      expect(input.value).toBe(expected);
    }
  });

  it("scrolls .terminal internally on cat without calling scrollIntoView and uses preventScroll on focus", async () => {
    const { view, root } = createMountedTerminalView();
    const terminalEl = root.querySelector<HTMLElement>(".terminal");
    const lineEl = root.querySelector<HTMLElement>(".terminal-line");
    const inputEl = root.querySelector<HTMLInputElement>(
      "input.terminal-input",
    );
    expect(terminalEl).not.toBeNull();
    expect(lineEl).not.toBeNull();
    expect(inputEl).not.toBeNull();
    if (!terminalEl || !lineEl || !inputEl) return;

    Object.defineProperty(terminalEl, "scrollHeight", {
      value: 4200,
      configurable: true,
    });
    const scrollIntoViewSpy = vi.fn();
    lineEl.scrollIntoView = scrollIntoViewSpy;
    const focusSpy = vi.spyOn(inputEl, "focus");

    await view.runCommand("cat ~/projects/ai-agent/read.md");

    expect(scrollIntoViewSpy).not.toHaveBeenCalled();
    expect(terminalEl.scrollTop).toBe(4200);
    expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
    expect(
      terminalEl.querySelectorAll(".code-block-header .sr-only").length,
    ).toBeGreaterThan(0);
  });

  it("renders clickable quick-command chips below welcome message and runs commands smoothly", async () => {
    const { root } = createMountedTerminalView();
    const group = root.querySelector<HTMLElement>(".terminal-quick-cmds");
    const inputEl = root.querySelector<HTMLInputElement>(
      "input.terminal-input",
    );
    expect(group).not.toBeNull();
    expect(group?.getAttribute("role")).toBe("group");
    expect(inputEl).not.toBeNull();
    if (!group || !inputEl) return;

    const chips = Array.from(
      group.querySelectorAll<HTMLButtonElement>("button.terminal-quick-chip"),
    );
    expect(chips.map((c) => c.textContent)).toEqual([
      "whoami",
      "projects",
      "ls ~",
      "cv",
      "help",
    ]);

    const focusSpy = vi.spyOn(inputEl, "focus");
    chips[0].click();

    await vi.waitFor(() => {
      expect(root.querySelector(".terminal-whoami")).not.toBeNull();
    });
    expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("navigates command history with ArrowUp and ArrowDown while preserving an unsent draft", async () => {
    const { view, root } = createMountedTerminalView();
    const input = root.querySelector<HTMLInputElement>("input.terminal-input");
    expect(input).not.toBeNull();
    if (!input) return;

    await view.runCommand("pwd");
    await view.runCommand("whoami");

    input.value = "ls ~";

    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }),
    );
    expect(input.value).toBe("whoami");

    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }),
    );
    expect(input.value).toBe("pwd");

    // Pressing ArrowUp at the oldest entry stays on the oldest entry
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }),
    );
    expect(input.value).toBe("pwd");

    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    expect(input.value).toBe("whoami");

    // Pressing ArrowDown past the latest entry restores the unsent draft
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    expect(input.value).toBe("ls ~");

    // Pressing ArrowDown again at the draft is a no-op
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    expect(input.value).toBe("ls ~");
  });
});

describe("App terminal toggle and active nav state", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    location.hash = "";
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("switches toggle label to [×] gui and clears aria-current on all route links in terminal mode", () => {
    localStorage.setItem("view", "normal");
    window.scrollTo = vi.fn();
    location.hash = "#/";
    const root = document.createElement("div");
    document.body.append(root);

    const app = new App(root);
    app.start();

    const toggleBtn = root.querySelector<HTMLButtonElement>(".toggle button");
    const navLinks = Array.from(
      root.querySelectorAll<HTMLAnchorElement>("nav.navbar a:not(.nav-brand)"),
    );
    expect(toggleBtn).not.toBeNull();
    expect(toggleBtn?.textContent).toBe(">_ terminal");
    expect(toggleBtn?.getAttribute("aria-pressed")).toBe("false");
    expect(navLinks[0].getAttribute("aria-current")).toBe("page");

    // Enter terminal mode via toggle button
    toggleBtn?.click();
    expect(toggleBtn?.textContent).toBe("[×] gui");
    expect(toggleBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(toggleBtn?.getAttribute("aria-label")).toBe(
      "Exit terminal view to GUI",
    );
    for (const link of navLinks) {
      expect(link.hasAttribute("aria-current")).toBe(false);
    }

    // Return to normal mode via toggle button
    toggleBtn?.click();
    expect(toggleBtn?.textContent).toBe(">_ terminal");
    expect(toggleBtn?.getAttribute("aria-pressed")).toBe("false");
    expect(navLinks[0].getAttribute("aria-current")).toBe("page");

    app.destroy();
  });
});
