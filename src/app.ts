import { closeLightbox } from "./lib/lightbox";
import NormalView from "./views/normalView";
import TerminalView from "./views/terminalView";
import type { View } from "./views/view";
import { VirtualFS } from "./virtualFS";

type Mode = "normal" | "terminal";

export default class App {
  public fs = new VirtualFS();
  public path = "/";
  public searchParams = new URLSearchParams();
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

    this.homeLinkEl = this.buildNavLink("1", "~/home", "#/", signal);
    this.projectsLinkEl = this.buildNavLink(
      "2",
      "projects",
      "#/projects",
      signal,
    );
    this.archiveLinkEl = this.buildNavLink("3", "archive", "#/archive", signal);
    this.cvLinkEl = this.cvLink(signal);

    navbar.append(
      this.brandLink(signal),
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
          return;
        }
        if (this.mode !== "normal") {
          return;
        }
        if (event.key === "1") {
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
          this.navigate("/cv");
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
    const [rawPath, rawQuery] = clean.split("?");
    const normalized = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
    const querySuffix = rawQuery ? `?${rawQuery}` : "";
    location.hash = `#${encodeURI(normalized)}${querySuffix}`;
  }

  public openInNormalView(route: string) {
    const parsed = this.parseRoute(route);
    const prevPath = this.path;
    this.path = parsed.path;
    this.searchParams = parsed.searchParams;

    if (location.hash !== parsed.canonicalHash) {
      try {
        history.pushState(null, "", parsed.canonicalHash);
      } catch {
        location.hash = parsed.canonicalHash;
      }
    }

    this.updateDocumentTitle();

    if (this.mode !== "normal") {
      this.setMode("normal");
      window.scrollTo?.(0, 0);
      return;
    }

    closeLightbox();
    this.updateActiveNav();
    this.view?.onNavigate(this.path);
    if (prevPath !== this.path) {
      window.scrollTo?.(0, 0);
    }
  }

  public syncHashWithoutReload(hash: string) {
    const [, rawQuery = ""] = hash.split("?");
    this.searchParams = new URLSearchParams(rawQuery);
    try {
      history.replaceState(null, "", hash);
    } catch {
      location.hash = hash;
    }
  }

  public setMode(mode: Mode) {
    closeLightbox();
    this.mode = mode;
    try {
      localStorage.setItem("view", mode);
    } catch {}
    this.updateToggleLabel();
    this.updateActiveNav();
    this.mountView();
  }

  private updateToggleLabel() {
    if (!this.toggleButton) return;
    const isNormal = this.mode === "normal";
    const glyph = document.createElement("span");
    glyph.className = "toggle-glyph";
    glyph.setAttribute("aria-hidden", "true");
    glyph.textContent = isNormal ? ">_" : "[×]";

    const label = document.createElement("span");
    label.className = "toggle-label";
    label.textContent = isNormal ? " terminal" : " gui";

    this.toggleButton.replaceChildren(glyph, label);
    this.toggleButton.setAttribute("aria-pressed", String(!isNormal));
    const aria = isNormal
      ? "Switch to terminal view"
      : "Exit terminal view to GUI";
    this.toggleButton.setAttribute("aria-label", aria);
    this.toggleButton.title = aria;
  }

  private updateActiveNav() {
    const isTerminal = this.mode === "terminal";
    const isProjects = !isTerminal && this.path.startsWith("/projects");
    const isArchive = !isTerminal && this.path.startsWith("/archive");
    const isCv = !isTerminal && this.path === "/cv";
    const isHome = !isTerminal && !isProjects && !isArchive && !isCv;
    const navStates: Array<[HTMLAnchorElement | undefined, boolean]> = [
      [this.homeLinkEl, isHome],
      [this.projectsLinkEl, isProjects],
      [this.archiveLinkEl, isArchive],
      [this.cvLinkEl, isCv],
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
    } else if (this.path === "/cv") {
      document.title = "CV — Denys Ilchenko";
    } else if (this.path.startsWith("/projects/")) {
      const slug = this.path
        .slice("/projects/".length)
        .replace(/\.md$/i, "")
        .split("/")[0];
      document.title = slug
        ? `${slug} — Denys Ilchenko`
        : "Projects — Denys Ilchenko";
    } else if (this.path.startsWith("/archive/")) {
      const segments = this.path
        .slice("/archive/".length)
        .split("/")
        .filter(Boolean);
      const rawSlug =
        segments.at(-1)?.toLowerCase() === "read.md"
          ? segments.at(-2)
          : segments.at(-1);
      const slug = rawSlug?.replace(/\.md$/i, "");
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

  private parseRoute(rawHash: string): {
    path: string;
    searchParams: URLSearchParams;
    canonicalHash: string;
    wasRedirected: boolean;
  } {
    const clean = rawHash.startsWith("#") ? rawHash.slice(1) : rawHash;
    const [rawPathSegment, rawQuery = ""] = clean.split("?");
    let decodedPath = rawPathSegment;
    try {
      decodedPath = decodeURIComponent(rawPathSegment);
    } catch {
      decodedPath = "/";
    }

    const resolved = this.fs.resolve("/", decodedPath);
    const lower = resolved.toLowerCase();

    if (lower === "/cv.pdf") {
      return {
        path: "/cv",
        searchParams: new URLSearchParams(),
        canonicalHash: "#/cv",
        wasRedirected: true,
      };
    }

    if (lower === "/cv-extended.pdf") {
      return {
        path: "/cv",
        searchParams: new URLSearchParams("v=extended"),
        canonicalHash: "#/cv?v=extended",
        wasRedirected: true,
      };
    }

    if (lower === "/readme.md" || lower === "/read.md") {
      return {
        path: "/",
        searchParams: new URLSearchParams(),
        canonicalHash: "#/",
        wasRedirected: true,
      };
    }

    const searchParams = new URLSearchParams(rawQuery);
    const path =
      resolved === "/archive" ||
      resolved === "/cv" ||
      this.fs.isDir(resolved) ||
      this.fs.isFile(resolved)
        ? resolved
        : "/";
    const querySuffix = rawQuery ? `?${rawQuery}` : "";
    const canonicalHash = `#${encodeURI(path)}${querySuffix}`;

    return {
      path,
      searchParams,
      canonicalHash,
      wasRedirected: false,
    };
  }

  private syncFromUrl() {
    closeLightbox();

    const parsed = this.parseRoute(location.hash);
    this.searchParams = parsed.searchParams;

    if (parsed.wasRedirected && location.hash !== parsed.canonicalHash) {
      try {
        history.replaceState(null, "", parsed.canonicalHash);
      } catch {
        location.hash = parsed.canonicalHash;
      }
    }

    const prevPath = this.path;
    this.path = parsed.path;

    this.updateActiveNav();
    this.updateDocumentTitle();
    this.view?.onNavigate(this.path);
    if (prevPath !== this.path) {
      window.scrollTo?.(0, 0);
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
    button.type = "button";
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

  private attachTerminalNavExit(
    link: HTMLAnchorElement,
    href: string,
    signal: AbortSignal,
  ) {
    link.addEventListener(
      "click",
      (event) => {
        if (
          this.mode !== "terminal" ||
          event.defaultPrevented ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0
        ) {
          return;
        }
        event.preventDefault();
        this.openInNormalView(href);
      },
      { signal },
    );
  }

  private brandLink(signal: AbortSignal): HTMLAnchorElement {
    const a = document.createElement("a");
    a.href = "#/";
    a.className = "nav-brand";
    a.textContent = "guest@denys";
    this.attachTerminalNavExit(a, "#/", signal);
    return a;
  }

  private buildNavLink(
    key: string,
    label: string,
    href: string,
    signal: AbortSignal,
  ): HTMLAnchorElement {
    const a = document.createElement("a");
    a.href = href;

    const k = document.createElement("span");
    k.className = "nav-key";
    k.setAttribute("aria-hidden", "true");
    k.textContent = `[${key}]`;

    a.append(k, label);
    this.attachTerminalNavExit(a, href, signal);
    return a;
  }

  private cvLink(signal: AbortSignal): HTMLAnchorElement {
    return this.buildNavLink("4", "cv.pdf", "#/cv", signal);
  }
}
