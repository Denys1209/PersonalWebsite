import cvUrl from "./content/cv.pdf?url";
import { closeLightbox } from "./lib/lightbox";
import NormalView from "./views/normalView";
import TerminalView from "./views/terminalView";
import type { View } from "./views/view";
import { VirtualFS } from "./virtualFS";

type Mode = "normal" | "terminal";

export default class App {
  public fs = new VirtualFS();
  public path = "/";
  private view: View | null = null;
  private mode: Mode = "normal";
  private content = document.createElement("main");
  private navbar?: HTMLElement;
  private toggleButton?: HTMLButtonElement;
  private homeLinkEl?: HTMLAnchorElement;
  private projectsLinkEl?: HTMLAnchorElement;
  private archiveLinkEl?: HTMLAnchorElement;
  private cvLinkEl?: HTMLAnchorElement;
  private abortController?: AbortController;
  private _root: HTMLElement;

  constructor(root: HTMLElement) {
    this._root = root;
  }

  public start() {
    try {
      this.mode =
        localStorage.getItem("view") === "terminal" ? "terminal" : "normal";
    } catch {}

    this.abortController?.abort();
    this.abortController = new AbortController();
    const { signal } = this.abortController;

    this.navbar?.remove();
    const navbar = document.createElement("nav");
    navbar.className = "navbar";
    navbar.setAttribute("aria-label", "Primary");
    this.navbar = navbar;

    this.homeLinkEl = this.buildNavLink("1", "~/home", "#/");
    this.projectsLinkEl = this.buildNavLink("2", "projects", "#/projects");
    this.archiveLinkEl = this.buildNavLink("3", "archive", "#/archive");
    this.cvLinkEl = this.cvLink();

    navbar.append(
      this.brandLink(),
      this.homeLinkEl,
      this.projectsLinkEl,
      this.archiveLinkEl,
      this.cvLinkEl,
      this.buildToggle(signal),
    );

    this._root.append(navbar, this.content);

    window.addEventListener("hashchange", () => this.syncFromUrl(), { signal });
    window.addEventListener(
      "keydown",
      (event) => {
        if (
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
        const target = event.target;
        if (
          target instanceof HTMLElement &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable)
        ) {
          return;
        }

        if (event.key === "`") {
          event.preventDefault();
          this.setMode(this.mode === "normal" ? "terminal" : "normal");
        } else if (event.key === "1") {
          event.preventDefault();
          this.navigate("/");
        } else if (event.key === "2") {
          event.preventDefault();
          this.navigate("/projects");
        } else if (event.key === "3") {
          event.preventDefault();
          this.navigate("/archive");
        } else if (event.key === "4") {
          event.preventDefault();
          this.cvLinkEl?.click();
        }
      },
      { signal },
    );

    this.syncFromUrl();
    this.mountView();
  }

  public destroy() {
    this.abortController?.abort();
    this.abortController = undefined;
    closeLightbox();
    this.view?.unmount();
    this.view = null;
    this.navbar?.remove();
    this.navbar = undefined;
    this.content.remove();
  }

  public navigate(vfsPath: string) {
    const clean = vfsPath.startsWith("#") ? vfsPath.slice(1) : vfsPath;
    const normalized = clean.startsWith("/") ? clean : `/${clean}`;
    location.hash = `#${encodeURI(normalized)}`;
  }

  public setMode(mode: Mode) {
    closeLightbox();
    this.mode = mode;
    try {
      localStorage.setItem("view", mode);
    } catch {}
    this.updateToggleLabel();
    this.mountView();
  }

  private updateToggleLabel() {
    if (!this.toggleButton) return;
    const isNormal = this.mode === "normal";
    const glyph = document.createElement("span");
    glyph.className = "toggle-glyph";
    glyph.textContent = isNormal ? ">_" : "[]";

    const label = document.createElement("span");
    label.className = "toggle-label";
    label.textContent = isNormal ? " terminal" : " normal";

    this.toggleButton.replaceChildren(glyph, label);
    const aria = isNormal ? "Switch to terminal view" : "Switch to normal view";
    this.toggleButton.setAttribute("aria-label", aria);
    this.toggleButton.title = aria;
  }

  private updateActiveNav() {
    const isProjects = this.path.startsWith("/projects");
    const isArchive = this.path.startsWith("/archive");
    const navStates: Array<[HTMLAnchorElement | undefined, boolean]> = [
      [this.homeLinkEl, !isProjects && !isArchive],
      [this.projectsLinkEl, isProjects],
      [this.archiveLinkEl, isArchive],
    ];
    for (const [link, active] of navStates) {
      if (!link) continue;
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }

  private updateDocumentTitle() {
    if (this.path === "/") {
      document.title = "Denys Ilchenko — Software Developer";
    } else if (this.path === "/projects") {
      document.title = "Projects — Denys Ilchenko";
    } else if (this.path === "/archive") {
      document.title = "Archive — Denys Ilchenko";
    } else if (this.path.startsWith("/projects/")) {
      const slug = this.path
        .slice("/projects/".length)
        .replace(/\.md$/i, "")
        .split("/")[0];
      document.title = slug
        ? `${slug} — Denys Ilchenko`
        : "Projects — Denys Ilchenko";
    } else if (this.path.startsWith("/archive/")) {
      const rest = this.path.startsWith("/archive/early-roots/")
        ? this.path.slice("/archive/early-roots/".length)
        : this.path.slice("/archive/".length);
      const slug = rest.replace(/\.md$/i, "").split("/")[0];
      document.title = slug
        ? `${slug} — Denys Ilchenko`
        : "Archive — Denys Ilchenko";
    } else {
      const label = this.path.slice(1).replace(/\.md$/i, "");
      document.title = label
        ? `${label} — Denys Ilchenko`
        : "Denys Ilchenko — Software Developer";
    }
  }

  private syncFromUrl() {
    closeLightbox();

    let rawHash = location.hash.slice(1);
    try {
      rawHash = decodeURIComponent(rawHash);
    } catch {
      rawHash = "/";
    }
    const prevPath = this.path;
    const path = this.fs.resolve("/", rawHash);
    this.path =
      path === "/archive" || this.fs.isDir(path) || this.fs.isFile(path)
        ? path
        : "/";

    this.updateActiveNav();
    this.updateDocumentTitle();
    this.view?.onNavigate(this.path);
    if (prevPath !== this.path) {
      window.scrollTo(0, 0);
    }
  }

  private mountView() {
    this.view?.unmount();
    this.view =
      this.mode === "terminal" ? new TerminalView(this) : new NormalView(this);
    document.body.dataset.view = this.mode;
    this.view.mount(this.content);
    this.view.onNavigate(this.path);
  }

  private buildToggle(signal: AbortSignal) {
    const toggle = document.createElement("div");
    const button = document.createElement("button");
    this.toggleButton = button;

    toggle.className = "toggle";
    this.updateToggleLabel();

    toggle.append(button);

    button.addEventListener(
      "click",
      () => {
        this.setMode(this.mode === "normal" ? "terminal" : "normal");
      },
      { signal },
    );

    return toggle;
  }

  private brandLink(): HTMLAnchorElement {
    const a = document.createElement("a");
    a.href = "#/";
    a.className = "nav-brand";
    a.textContent = "guest@denys";
    return a;
  }

  private buildNavLink(
    key: string,
    label: string,
    href: string,
  ): HTMLAnchorElement {
    const a = document.createElement("a");
    a.href = href;

    const k = document.createElement("span");
    k.className = "nav-key";
    k.setAttribute("aria-hidden", "true");
    k.textContent = `[${key}]`;

    a.append(k, label);
    return a;
  }

  private cvLink(): HTMLAnchorElement {
    const link = this.buildNavLink("4", "cv.pdf", cvUrl);
    link.download = "cv.pdf";
    return link;
  }
}
