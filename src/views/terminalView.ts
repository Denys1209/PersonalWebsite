import type App from "../app";
import ArchiveCommand from "../commands/archiveCommand";
import CatCommand from "../commands/catCommand";
import CdCommand from "../commands/cdCommand";
import ClearCommand from "../commands/clearCommand";
import type { default as Command, TerminalContext } from "../commands/command";
import CvCommand from "../commands/cvCommand";
import ExitCommand from "../commands/exitCommand";
import HelpCommand from "../commands/helpCommand";
import LsCommand from "../commands/lsCommand";
import OpenCommand from "../commands/openCommand";
import ProjectsCommand from "../commands/projectsCommand";
import PwdCommand from "../commands/pwdCommand";
import SkillsCommand from "../commands/skillsCommand";
import WhoamiCommand from "../commands/whoamiCommand";
import type { VirtualFS } from "../virtualFS";
import type { View } from "./view";

function longestCommonPrefix(items: string[]): string {
  if (items.length === 0) return "";
  let prefix = items[0];
  for (let i = 1; i < items.length; i++) {
    while (!items[i].startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
      if (!prefix) return "";
    }
  }
  return prefix;
}

// Builds the prompt: guest@denys:~/projects$
function buildPrompt(path: string): HTMLSpanElement {
  const wrap = document.createElement("span");
  wrap.className = "terminal-prompt";

  const user = document.createElement("span");
  user.className = "terminal-user";
  user.textContent = "guest@denys";

  const dir = document.createElement("span");
  dir.className = "terminal-path";
  dir.textContent = path === "/" ? "~" : "~" + path;

  wrap.append(user, ":", dir, "$");
  return wrap;
}

export default class TerminalView implements View, TerminalContext {
  private listOfAvailableCommand: Map<string, Command>;

  private _app: App;
  private _cwd = "/";

  private _history: string[] = [];
  private _historyIndex = 0;
  private _draft = "";
  private _commandQueue: Promise<void> = Promise.resolve();
  private _announceToggle = false;
  private _abortController?: AbortController;

  // Outer TUI shell (.tui-shell > .tui-panel + .tui-statusbar).
  private _shellEl = document.createElement("div");
  private _liveRegion = document.createElement("div");
  private _headerPathEl = document.createElement("span");
  private _statusPathEl = document.createElement("span");

  // The .terminal box: output lines first, the input line always last.
  private _livingDiv = document.createElement("div");
  // The input line itself (a <label>, so clicking the prompt focuses the input).
  private _terminalDiv = document.createElement("label");
  private _promptEl: HTMLSpanElement = buildPrompt("/");
  private _input = document.createElement("input");

  public fileSystem: VirtualFS;

  public get cwd() {
    return this._cwd;
  }

  // Commands (cd) assign here: moves the terminal AND updates the URL.
  public set cwd(value: string) {
    this.showDirectory(value);
    this._app.navigate(value);
    this.announce(`Moved to ${value}`);
  }

  constructor(app: App) {
    this._app = app;
    this.fileSystem = app.fs; // share the app's filesystem instead of building a second one

    this.listOfAvailableCommand = new Map();

    const cd = new CdCommand(this);
    const ls = new LsCommand(this);
    const cat = new CatCommand(this);
    const pwd = new PwdCommand(this);
    const whoami = new WhoamiCommand(this);
    const skills = new SkillsCommand(this);
    const projects = new ProjectsCommand(this);
    const archive = new ArchiveCommand(this);
    const cv = new CvCommand(this);
    const open = new OpenCommand(this);
    const help = new HelpCommand(this, this.listOfAvailableCommand);
    const clear = new ClearCommand(this);
    const exit = new ExitCommand(this);

    this.listOfAvailableCommand.set(cd.name, cd);
    this.listOfAvailableCommand.set(ls.name, ls);
    this.listOfAvailableCommand.set(cat.name, cat);
    this.listOfAvailableCommand.set(pwd.name, pwd);
    this.listOfAvailableCommand.set(whoami.name, whoami);
    this.listOfAvailableCommand.set(skills.name, skills);
    this.listOfAvailableCommand.set(projects.name, projects);
    this.listOfAvailableCommand.set(archive.name, archive);
    this.listOfAvailableCommand.set(cv.name, cv);
    this.listOfAvailableCommand.set(open.name, open);
    this.listOfAvailableCommand.set(help.name, help);
    this.listOfAvailableCommand.set(clear.name, clear);
    this.listOfAvailableCommand.set(exit.name, exit);

    this.build();
  }

  // ---- View interface -------------------------------------------------

  public mount(root: HTMLElement): void {
    this._abortController?.abort();
    this._abortController = new AbortController();
    const { signal } = this._abortController;

    document.addEventListener(
      "keydown",
      (event) => {
        if (
          event.defaultPrevented ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          event.isComposing
        ) {
          return;
        }
        if (document.querySelector("dialog[open]")) {
          return;
        }
        if (event.key === "Escape") {
          event.preventDefault();
          this.exitToNormalView();
        }
      },
      { signal },
    );

    root.append(this._shellEl);
    window.scrollTo?.(0, 0);
    this._input.focus({ preventScroll: true }); // must happen after the element is on the page
  }

  public unmount(): void {
    this._abortController?.abort();
    this._abortController = undefined;
    this._shellEl.remove();
  }

  // Called by App when the URL changed (back button, pasted link, view switch).
  public onNavigate(path: string): void {
    const fs = this.fileSystem;
    // The URL can point at a file; a terminal can only "be" in a folder.
    this.showDirectory(fs.isDir(path) ? path : fs.parent(path));
  }

  // ---- Output helpers (used by commands) ------------------------------

  public announce(message: string): void {
    this._announceToggle = !this._announceToggle;
    this._liveRegion.textContent = this._announceToggle
      ? message
      : `${message}\u00A0`;
  }

  public leaveError(text: string) {
    const p = document.createElement("p");
    p.className = "terminal-error";
    p.textContent = text;
    this.leaveMessageInTerminal(p);
    this.announce(`Command failed: ${text}`);
  }

  public print(text: string) {
    const p = document.createElement("p");
    p.textContent = text;
    this.leaveMessageInTerminal(p);
  }

  public leaveMessageInTerminal(node: HTMLElement) {
    this._terminalDiv.before(node);
  }

  public clearAllText() {
    for (const child of Array.from(this._livingDiv.children)) {
      if (child !== this._terminalDiv) {
        child.remove();
      }
    }
    this.announce("Terminal cleared");
  }

  public exitToNormalView(): void {
    this._app.setMode("normal");
  }

  public openRoute(route: string): void {
    if (typeof this._app.openInNormalView === "function") {
      this._app.openInNormalView(route);
    } else {
      this._app.navigate(route);
      this._app.setMode("normal");
    }
  }

  public runCommand(text: string): Promise<void> {
    const next = this._commandQueue.then(() => this.executeCommand(text));
    this._commandQueue = next.catch(() => {});
    return next;
  }

  private async executeCommand(text: string): Promise<void> {
    if (text.trim()) {
      this._history.push(text);
    }
    this._historyIndex = this._history.length;
    this._draft = "";

    this.echo(text);

    try {
      await this.parseCommand(text);
    } catch (error) {
      console.error(error);
      this.leaveError("Something went wrong running that command.");
    }

    if (!this._shellEl.isConnected) return;
    this.scrollToBottom();
    this._input.focus({ preventScroll: true });
  }

  // ---- Internals ------------------------------------------------------

  private scrollToBottom(): void {
    this._livingDiv.scrollTop = this._livingDiv.scrollHeight;
  }

  private showDirectory(dir: string) {
    this._cwd = dir;
    const formatted = dir === "/" ? "~" : `~${dir}`;
    const next = buildPrompt(dir);
    this._promptEl.replaceWith(next);
    this._promptEl = next;
    this._headerPathEl.textContent = formatted;
    this._statusPathEl.textContent = formatted;
  }

  private echo(text: string) {
    const row = document.createElement("div");
    row.className = "terminal-echo";

    const cmd = document.createElement("span");
    cmd.textContent = text; // textContent, never innerHTML: this is user-typed text

    row.append(buildPrompt(this._cwd), cmd);
    this.leaveMessageInTerminal(row);
  }

  private async parseCommand(text: string) {
    const [name, ...args] = text.trim().split(/\s+/);

    if (!name) return;

    const command = this.listOfAvailableCommand.get(name.toLowerCase());

    if (!command) {
      this.leaveError(`${name}: command not found`);
      return;
    }

    await command.execute(args);
  }

  private handleHistoryNavigation(direction: "up" | "down") {
    const input = this._input;
    if (this._history.length === 0) return;

    if (direction === "up") {
      if (this._historyIndex === this._history.length) {
        this._draft = input.value;
      }
      if (this._historyIndex > 0) {
        this._historyIndex--;
        input.value = this._history[this._historyIndex];
      }
    } else {
      if (this._historyIndex >= this._history.length) return;
      this._historyIndex++;
      input.value =
        this._historyIndex === this._history.length
          ? this._draft
          : this._history[this._historyIndex];
    }

    input.setSelectionRange(input.value.length, input.value.length);
  }

  private handleTabComplete() {
    const input = this._input;
    const value = input.value;
    const match = value.match(/^(\s*)(\S*)$/);

    if (match) {
      // Completing the command name (first token).
      const [, leading, token] = match;
      const prefix = token.toLowerCase();
      const candidates = [...this.listOfAvailableCommand.keys()]
        .filter((cmd) => cmd.startsWith(prefix))
        .sort();

      if (candidates.length === 1) {
        input.value = leading + candidates[0];
      } else if (candidates.length > 1) {
        const common = longestCommonPrefix(candidates);
        if (common.length > prefix.length) {
          input.value = leading + common;
        } else {
          this.echo(value);
          this.print(candidates.join("  "));
          if (this._shellEl.isConnected) {
            this.scrollToBottom();
          }
        }
      }
      return;
    }

    // Completing a filesystem path (subsequent token).
    const afterSpaceMatch = value.match(/^(.*\s)(\S*)$/);
    if (!afterSpaceMatch) return;

    const [, before, token] = afterSpaceMatch;
    if (token === "~") {
      input.value = before + "~/";
      return;
    }

    const lastSlash = token.lastIndexOf("/");
    const dirPart = lastSlash >= 0 ? token.slice(0, lastSlash + 1) : "";
    const prefix = lastSlash >= 0 ? token.slice(lastSlash + 1) : token;
    const searchDir = dirPart
      ? this.fileSystem.resolve(this._cwd, dirPart)
      : this._cwd;

    if (!this.fileSystem.isDir(searchDir)) return;

    const candidates = this.fileSystem
      .list(searchDir)
      .filter((entry) => entry.startsWith(prefix));

    if (candidates.length === 1) {
      input.value = before + dirPart + candidates[0];
    } else if (candidates.length > 1) {
      const common = longestCommonPrefix(candidates);
      if (common.length > prefix.length) {
        input.value = before + dirPart + common;
      } else {
        this.echo(value);
        this.print(candidates.join("  "));
        if (this._shellEl.isConnected) {
          this.scrollToBottom();
        }
      }
    }
  }

  private build() {
    this._livingDiv.className = "terminal";
    this._terminalDiv.className = "terminal-line";

    this._liveRegion.setAttribute("role", "status");
    this._liveRegion.setAttribute("aria-live", "polite");
    this._liveRegion.setAttribute("aria-atomic", "true");
    this._liveRegion.classList.add("sr-only");

    const input = this._input;
    input.className = "terminal-input";
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.autocapitalize = "off";
    input.setAttribute("autocorrect", "off");
    input.setAttribute("aria-label", "Terminal command");

    input.addEventListener("keydown", async (event) => {
      const noModifiers =
        !event.ctrlKey && !event.metaKey && !event.altKey && !event.isComposing;

      if (noModifiers && (event.key === "Escape" || event.key === "`")) {
        event.preventDefault();
        event.stopPropagation();
        this.exitToNormalView();
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        this.handleHistoryNavigation("up");
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        this.handleHistoryNavigation("down");
        return;
      }

      if (
        event.key === "Tab" &&
        !event.shiftKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        this.handleTabComplete();
        return;
      }

      if (event.key !== "Enter" || event.isComposing) return;

      const text = input.value;
      input.value = "";
      await this.runCommand(text);
    });

    // Clicking anywhere focuses the input, unless clicking an interactive element or selecting text.
    this._livingDiv.addEventListener("click", (event) => {
      const target = event.target;
      const routeLink =
        target instanceof Element
          ? target.closest<HTMLAnchorElement>("a[data-terminal-open-route]")
          : null;
      if (routeLink) {
        if (
          !event.defaultPrevented &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.shiftKey &&
          !event.altKey &&
          event.button === 0
        ) {
          const route = routeLink.dataset.terminalOpenRoute;
          if (route) {
            event.preventDefault();
            this.openRoute(route);
          }
        }
        return;
      }
      if (
        target instanceof Element &&
        target.closest("a, button, dialog, summary, input, textarea")
      ) {
        return;
      }
      if (!window.getSelection()?.toString()) {
        input.focus({ preventScroll: true });
      }
    });

    this._terminalDiv.append(this._promptEl, input);
    this._livingDiv.append(this._terminalDiv);

    const welcome = document.createElement("p");
    welcome.className = "terminal-welcome";
    welcome.textContent = "Welcome! Type 'help' or pick a quick command below.";
    this.leaveMessageInTerminal(welcome);

    const quickCommands = document.createElement("div");
    quickCommands.className = "terminal-quick-cmds";
    quickCommands.setAttribute("role", "group");
    quickCommands.setAttribute("aria-label", "Quick commands");

    const quickLabel = document.createElement("span");
    quickLabel.className = "terminal-quick-label";
    quickLabel.setAttribute("aria-hidden", "true");
    quickLabel.textContent = "try:";
    quickCommands.append(quickLabel);

    for (const cmd of ["whoami", "projects", "ls ~", "cv", "help"]) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "terminal-quick-chip";
      chip.dataset.command = cmd;
      chip.textContent = cmd;
      chip.setAttribute("aria-label", `Run ${cmd}`);
      chip.addEventListener("click", () => {
        void this.runCommand(cmd);
      });
      quickCommands.append(chip);
    }
    this.leaveMessageInTerminal(quickCommands);

    // Frame terminal inside .tui-shell > .tui-panel + .tui-statusbar
    this._shellEl.className = "tui-shell";

    const srHeading = document.createElement("h1");
    srHeading.textContent = "Interactive Terminal";
    srHeading.classList.add("sr-only");

    const panel = document.createElement("section");
    panel.className = "tui-panel";

    const header = document.createElement("div");
    header.className = "tui-panel-header";

    const titleWrap = document.createElement("div");
    titleWrap.className = "terminal-header-title";

    const titleUser = document.createElement("span");
    titleUser.className = "terminal-user";
    titleUser.textContent = "guest@denys";

    const titleDash = document.createElement("span");
    titleDash.className = "tui-status-sep";
    titleDash.setAttribute("aria-hidden", "true");
    titleDash.textContent = "—";

    const titleSub = document.createElement("span");
    titleSub.className = "terminal-header-subtitle";
    titleSub.textContent = "interactive shell";

    const titleSep = document.createElement("span");
    titleSep.className = "tui-status-sep";
    titleSep.setAttribute("aria-hidden", "true");
    titleSep.textContent = "│";

    this._headerPathEl.className = "terminal-path";
    this._headerPathEl.textContent = "~";

    titleWrap.append(
      titleUser,
      titleDash,
      titleSub,
      titleSep,
      this._headerPathEl,
    );

    const meta = document.createElement("span");
    meta.className = "tui-panel-meta";
    meta.textContent = "TTY · bash-like";

    header.append(titleWrap, meta);
    panel.append(header, this._livingDiv);

    const statusBar = document.createElement("footer");
    statusBar.className = "tui-statusbar";

    const statusLeft = document.createElement("div");
    statusLeft.className = "tui-status-left";

    const pill = document.createElement("span");
    pill.className = "tui-mode-pill tui-mode-pill--terminal";
    pill.textContent = "TERMINAL";

    this._statusPathEl.className = "tui-status-path";
    this._statusPathEl.textContent = "~";

    statusLeft.append(pill, this._statusPathEl);

    const statusRight = document.createElement("div");
    statusRight.className = "tui-status-right";

    const hint = document.createElement("span");
    hint.className = "tui-status-hint";

    const tabKbd = document.createElement("kbd");
    tabKbd.textContent = "Tab";
    const histKbd = document.createElement("kbd");
    histKbd.textContent = "↑↓";
    const escKbd = document.createElement("kbd");
    escKbd.textContent = "Esc";
    const tickKbd = document.createElement("kbd");
    tickKbd.textContent = "`";

    hint.append(
      tabKbd,
      " autocomplete · ",
      histKbd,
      " history · ",
      escKbd,
      "/",
      tickKbd,
    );

    const exitBtn = document.createElement("button");
    exitBtn.type = "button";
    exitBtn.className = "tui-status-exit";
    exitBtn.setAttribute("aria-label", "Exit terminal view");
    const exitGlyph = document.createElement("span");
    exitGlyph.className = "tui-cta-glyph";
    exitGlyph.setAttribute("aria-hidden", "true");
    exitGlyph.textContent = "[×]";
    exitBtn.append(exitGlyph, " exit");
    exitBtn.addEventListener("click", () => this.exitToNormalView());

    statusRight.append(hint, exitBtn);

    statusBar.append(statusLeft, statusRight);
    this._shellEl.append(srHeading, this._liveRegion, panel, statusBar);
  }
}
