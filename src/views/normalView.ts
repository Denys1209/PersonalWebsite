import type App from "../app";
import { PROJECTS } from "../data/profile";
import { renderMarkdown } from "../lib/markdown";
import { renderMermaid } from "../lib/mermaid";
import { buildArchiveView } from "./normal/archiveView";
import { buildBreadcrumbs } from "./normal/breadcrumbs";
import { buildHomeHero, enhanceSkillLists } from "./normal/homeHero";
import { buildChildCards } from "./normal/projectGrid";
import { buildStatusBar } from "./normal/statusBar";
import type { View } from "./view";

function createDirHeading(dir: string): HTMLHeadingElement {
  const heading = document.createElement("h1");
  heading.className = "tui-dir-heading";
  heading.classList.add("sr-only");
  const segment = dir.split("/").filter(Boolean).pop() ?? "Home";
  heading.textContent = segment.charAt(0).toUpperCase() + segment.slice(1);
  return heading;
}

export default class NormalView implements View {
  private el = document.createElement("div");
  private _app: App;
  private renderSeq = 0;
  private scrollPctEl: HTMLSpanElement | null = null;
  private scrollRafId: number | null = null;
  private handleScroll = () => this.scheduleScrollUpdate();

  public constructor(app: App) {
    this._app = app;
    this.el.className = "tui-shell";
  }

  public mount(root: HTMLElement): void {
    root.append(this.el);
    window.addEventListener("scroll", this.handleScroll, { passive: true });
    window.addEventListener("resize", this.handleScroll, { passive: true });
  }

  public unmount(): void {
    this.renderSeq++;
    if (this.scrollRafId !== null) {
      cancelAnimationFrame(this.scrollRafId);
      this.scrollRafId = null;
    }
    window.removeEventListener("scroll", this.handleScroll);
    window.removeEventListener("resize", this.handleScroll);
    this.scrollPctEl = null;
    this.el.remove();
  }

  public onNavigate(path: string): void {
    void this.render(path);
  }

  private scrollToTop(): void {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }

  private scheduleScrollUpdate(): void {
    if (this.scrollRafId !== null) return;
    this.scrollRafId = requestAnimationFrame(() => {
      this.scrollRafId = null;
      this.updateScrollPercent();
    });
  }

  private updateScrollPercent(): void {
    if (!this.scrollPctEl) return;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const pct =
      maxScroll <= 0
        ? 100
        : Math.min(
            100,
            Math.max(0, Math.round((window.scrollY / maxScroll) * 100)),
          );
    this.scrollPctEl.textContent = `${pct}%`;
  }

  private async render(path: string) {
    const seq = ++this.renderSeq;

    if (path === "/archive") {
      const { panel, statusDetail, onFilterChange } = buildArchiveView();
      const { bar, scrollPctEl } = buildStatusBar(path, statusDetail, () =>
        this.scrollToTop(),
      );
      const statusDetailEl =
        bar.querySelector<HTMLSpanElement>(".tui-status-detail");
      onFilterChange((nextDetail) => {
        if (statusDetailEl) statusDetailEl.textContent = nextDetail;
      });
      this.scrollPctEl = scrollPctEl;
      this.el.replaceChildren(panel, bar);
      this.updateScrollPercent();
      return;
    }
    const { fs } = this._app;
    const dir = fs.isDir(path) ? path : fs.parent(path);
    const mdPath = fs.isFile(path)
      ? path
      : (dir === "/" ? "" : dir) + "/read.md";

    const rawMd = fs.isFile(mdPath) ? fs.read(mdPath) : undefined;
    const cards = buildChildCards(fs, dir);

    let markdownEl: HTMLElement | null = null;
    if (rawMd !== undefined) {
      markdownEl = await renderMarkdown(rawMd);
      if (seq !== this.renderSeq) return;
    }

    const panel = document.createElement("section");
    panel.className = "tui-panel";

    const header = document.createElement("div");
    header.className = "tui-panel-header";

    const meta = document.createElement("span");
    meta.className = "tui-panel-meta";
    const lineCount = rawMd ? rawMd.split(/\r?\n/).length : 0;
    const isProjectsDir = dir === "/projects";
    const noun = isProjectsDir
      ? cards?.count === 1
        ? "project"
        : "projects"
      : cards?.count === 1
        ? "item"
        : "items";
    const detail =
      cards && !markdownEl ? `${cards.count} ${noun}` : `${lineCount} lines`;
    meta.textContent =
      cards && !markdownEl
        ? `DIR · ${detail}`
        : `FILE · ${mdPath.split("/").pop() ?? "read.md"}`;

    const projectMatch = dir.match(/^\/projects\/([^/]+)$/);
    const projectRepoUrl = projectMatch
      ? PROJECTS[projectMatch[1]]?.repo
      : undefined;

    const headerActions = document.createElement("div");
    headerActions.className = "tui-panel-header-actions";
    if (projectRepoUrl) {
      const repoLink = document.createElement("a");
      repoLink.className = "tui-panel-repo-link";
      repoLink.href = projectRepoUrl;
      repoLink.target = "_blank";
      repoLink.rel = "noopener noreferrer";
      repoLink.setAttribute("aria-label", "View source code on GitHub");
      const repoGlyph = document.createElement("span");
      repoGlyph.className = "tui-cta-glyph";
      repoGlyph.setAttribute("aria-hidden", "true");
      repoGlyph.textContent = "[↗]";
      repoLink.append(repoGlyph, " GitHub");
      headerActions.append(repoLink);
    }
    headerActions.append(meta);

    header.append(buildBreadcrumbs(path), headerActions);

    const body = document.createElement("div");
    body.className = "tui-panel-body";

    if (path === "/") {
      const projectCount = fs
        .list("/projects")
        .filter((name) => name !== "read.md").length;
      body.append(
        buildHomeHero(projectCount, () => this._app.setMode("terminal")),
      );
    }
    if (cards && !markdownEl) {
      body.append(createDirHeading(dir), cards.grid);
      const dirFooter = document.createElement("div");
      dirFooter.className = "tui-panel-footer";
      const displayDir = dir === "/" ? "~" : `~${dir}`;
      dirFooter.textContent = `-- ${cards.count} ${noun} in ${displayDir} --`;
      body.append(dirFooter);
    }
    if (markdownEl) {
      if (path === "/") {
        enhanceSkillLists(markdownEl);
      }
      body.append(markdownEl);
    }
    if (cards && markdownEl && dir !== "/") {
      body.append(cards.grid);
    }

    panel.append(header, body);

    const { bar, scrollPctEl } = buildStatusBar(path, detail, () =>
      this.scrollToTop(),
    );
    this.scrollPctEl = scrollPctEl;

    this.el.replaceChildren(panel, bar);
    this.updateScrollPercent();

    if (markdownEl) {
      await renderMermaid(markdownEl);
      if (seq === this.renderSeq) {
        this.updateScrollPercent();
      }
    }
  }
}
