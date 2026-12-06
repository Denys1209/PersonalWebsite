import type App from "../app";
import { renderMarkdown, renderMermaid } from "../main";
import type { View } from "./view";

interface CardMeta {
  title: string;
  summary: string;
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractCardMeta(markdown: string | undefined, fallback: string): CardMeta {
  if (!markdown) {
    return { title: fallback, summary: "Open directory to explore." };
  }

  let title = fallback;
  let summary = "";
  let inCodeFence = false;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence || !line) continue;
    if (line.startsWith("<!--") || line.startsWith("---")) continue;

    if (title === fallback && line.startsWith("# ")) {
      const parsed = stripInlineMarkdown(line.slice(2));
      if (parsed) title = parsed;
      continue;
    }

    if (
      !summary &&
      !line.startsWith("#") &&
      !line.startsWith("!") &&
      !line.startsWith("[!") &&
      !line.startsWith("|") &&
      !line.startsWith(">") &&
      !line.startsWith("<")
    ) {
      const parsed = stripInlineMarkdown(line);
      if (parsed.length > 20) {
        summary = parsed;
      }
    }

    if (title !== fallback && summary) break;
  }

  return {
    title,
    summary: summary || "View project documentation and architecture.",
  };
}

export default class NormalView implements View {
  private el = document.createElement("div");
  private _app: App;
  private renderSeq = 0;
  private scrollPctEl: HTMLSpanElement | null = null;
  private handleScroll = () => this.updateScrollPercent();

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
    window.removeEventListener("scroll", this.handleScroll);
    window.removeEventListener("resize", this.handleScroll);
    this.scrollPctEl = null;
    this.el.remove();
  }

  public onNavigate(path: string): void {
    void this.render(path);
  }

  private link(label: string, path: string): HTMLAnchorElement {
    const a = document.createElement("a");
    a.href = "#" + encodeURI(path);
    a.textContent = label;
    return a;
  }

  private breadcrumbs(path: string): HTMLElement {
    const nav = document.createElement("nav");
    nav.setAttribute("aria-label", "Breadcrumb");
    nav.className = "breadcrumbs";

    const crumbs = [{ label: "~/home", path: "/" }];

    let acc = "";
    for (const part of path.split("/").filter(Boolean)) {
      acc += "/" + part;
      crumbs.push({ label: part, path: acc });
    }

    crumbs.forEach((c, i) => {
      if (i > 0) {
        const sep = document.createElement("span");
        sep.className = "breadcrumbs-sep";
        sep.textContent = "/";
        nav.append(sep);
      }

      if (i === crumbs.length - 1) {
        const here = document.createElement("span");
        here.className = "breadcrumbs-label";
        here.textContent = c.label;
        here.setAttribute("aria-current", "page");
        nav.append(here);
      } else {
        nav.append(this.link(c.label, c.path));
      }
    });

    return nav;
  }

  private childCards(dir: string): { grid: HTMLElement; count: number } | null {
    const { fs } = this._app;
    const entries = fs.list(dir).filter((name) => name !== "read.md");
    if (entries.length === 0) return null;

    const grid = document.createElement("div");
    grid.className = "tui-card-grid";

    for (const name of entries) {
      const isDir = name.endsWith("/");
      const clean = isDir ? name.slice(0, -1) : name;
      const targetPath = fs.join(dir, clean);
      const mdCandidate = isDir ? fs.join(targetPath, "read.md") : targetPath;
      const meta = extractCardMeta(fs.read(mdCandidate), clean);

      const card = document.createElement("a");
      card.className = "tui-card";
      card.href = "#" + encodeURI(targetPath);

      const header = document.createElement("div");
      header.className = "tui-card-header";

      const pathSpan = document.createElement("span");
      pathSpan.className = "tui-card-path";
      pathSpan.textContent = isDir ? `${clean}/` : clean;

      const tag = document.createElement("span");
      tag.className = "tui-card-tag";
      tag.textContent = isDir ? "DIR" : "FILE";

      header.append(pathSpan, tag);

      const body = document.createElement("div");
      body.className = "tui-card-body";

      const title = document.createElement("h3");
      title.className = "tui-card-title";
      title.textContent = meta.title;

      const summary = document.createElement("p");
      summary.className = "tui-card-summary";
      summary.textContent = meta.summary;

      body.append(title, summary);
      card.append(header, body);
      grid.append(card);
    }

    return { grid, count: entries.length };
  }

  private statusBar(path: string, detail: string): HTMLElement {
    const bar = document.createElement("footer");
    bar.className = "tui-statusbar";

    const left = document.createElement("div");
    left.className = "tui-status-left";

    const pill = document.createElement("span");
    pill.className = "tui-mode-pill";
    pill.textContent = "NORMAL";

    const pathEl = document.createElement("span");
    pathEl.className = "tui-status-path";
    pathEl.textContent = path === "/" ? "~" : `~${path}`;

    const sep = document.createElement("span");
    sep.className = "tui-status-sep";
    sep.textContent = "│";

    const detailEl = document.createElement("span");
    detailEl.textContent = detail;

    left.append(pill, pathEl, sep, detailEl);

    const right = document.createElement("div");
    right.className = "tui-status-right";

    const enc = document.createElement("span");
    enc.textContent = "UTF-8";

    const scrollPct = document.createElement("span");
    scrollPct.className = "tui-status-scroll";
    scrollPct.textContent = "0%";
    scrollPct.setAttribute("aria-label", "Scroll position");
    this.scrollPctEl = scrollPct;

    const topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "tui-status-top";
    topBtn.textContent = "[↑ top]";
    topBtn.setAttribute("aria-label", "Scroll to top");
    topBtn.addEventListener("click", () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    });

    const hint = document.createElement("span");
    hint.className = "tui-status-hint";
    const kbd = document.createElement("kbd");
    kbd.textContent = "`";
    hint.append("press ", kbd, " for terminal");

    right.append(enc, scrollPct, topBtn, hint);
    bar.append(left, right);
    return bar;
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
    const { fs } = this._app;
    const dir = fs.isDir(path) ? path : fs.parent(path);
    const mdPath = fs.isFile(path)
      ? path
      : (dir === "/" ? "" : dir) + "/read.md";

    const rawMd = fs.isFile(mdPath) ? fs.read(mdPath) : undefined;
    const cards = this.childCards(dir);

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
    const detail =
      cards && !markdownEl
        ? `${cards.count} ${cards.count === 1 ? "item" : "items"}`
        : `${lineCount} lines`;
    meta.textContent =
      cards && !markdownEl
        ? `DIR · ${detail}`
        : `FILE · ${mdPath.split("/").pop() ?? "read.md"}`;

    header.append(this.breadcrumbs(path), meta);

    const body = document.createElement("div");
    body.className = "tui-panel-body";

    if (cards && !markdownEl) {
      body.append(cards.grid);
    }
    if (markdownEl) {
      body.append(markdownEl);
    }
    if (cards && markdownEl && dir !== "/") {
      body.append(cards.grid);
    }

    panel.append(header, body);
    this.el.replaceChildren(panel, this.statusBar(path, detail));
    this.updateScrollPercent();

    if (markdownEl) {
      await renderMermaid(markdownEl);
      if (seq === this.renderSeq) {
        this.updateScrollPercent();
      }
    }
  }
}
