import type App from "../app";
import { renderMarkdown, renderMermaid } from "../main";
import type { View } from "./view";

interface CardMeta {
  title: string;
  summary: string;
  lines: number;
}

interface ProjectOverride {
  title?: string;
  stack: string;
  featured?: "primary" | "secondary";
  order: number;
}

const PROJECT_OVERRIDES: Record<string, ProjectOverride> = {
  lang: {
    stack: "Rust · PyTorch",
    featured: "primary",
    order: 0,
  },
  "ai-agent": {
    title: "Local AI Code Agent",
    stack: "Python · gRPC",
    order: 1,
  },
  "diplom-web-api": {
    stack: ".NET 8 · Postgres",
    order: 2,
  },
  "ai-chat": {
    stack: "C# · Python · Next.js",
    featured: "secondary",
    order: 3,
  },
  "diplom-website": {
    stack: "Next.js · TS",
    order: 4,
  },
  "quote-craft": {
    stack: "Next.js · HeroUI",
    order: 5,
  },
  "web-api-for-hikka": {
    title: "Hikka-to Web API",
    stack: ".NET 8 · Web API",
    order: 6,
  },
};

function normalizeSlug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function cleanCardTitle(rawTitle: string, slug: string, overrideTitle?: string): string {
  if (overrideTitle) return overrideTitle;

  const slugNorm = normalizeSlug(slug);
  let cleaned = rawTitle.trim();

  // Strip redundant trailing parenthetical slug, e.g. "Anytour Web API (DiplomWebApi)"
  const parenMatch = cleaned.match(/\s*\(([^)]+)\)\s*$/);
  if (parenMatch && normalizeSlug(parenMatch[1]) === slugNorm) {
    cleaned = cleaned.slice(0, parenMatch.index).trim();
  }

  // Strip redundant leading slug prefix, e.g. "lang — Custom Lisp Language..."
  const prefixMatch = cleaned.match(/^([^\s—–:-]+)\s*[—–:-]\s+(.+)$/);
  if (prefixMatch && normalizeSlug(prefixMatch[1]) === slugNorm) {
    cleaned = prefixMatch[2].trim();
  }

  return cleaned || slug;
}

function truncateAtWord(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const slice = text.slice(0, maxChars);
  const lastPeriod = slice.lastIndexOf(". ");
  if (lastPeriod >= maxChars * 0.55) {
    return slice.slice(0, lastPeriod + 1);
  }
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > maxChars * 0.5 ? slice.slice(0, lastSpace) : slice;
  return cut.replace(/[\s,;:\-—–(]+$/, "") + "…";
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractCardMeta(
  markdown: string | undefined,
  fallback: string,
  maxSummaryChars: number,
  overrideTitle?: string
): CardMeta {
  if (!markdown) {
    return { title: overrideTitle ?? fallback, summary: "Open directory to explore.", lines: 0 };
  }

  const rawLines = markdown.split(/\r?\n/);
  let title = fallback;
  let summary = "";
  let inCodeFence = false;

  for (const rawLine of rawLines) {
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
    title: cleanCardTitle(title, fallback, overrideTitle),
    summary: truncateAtWord(
      summary || "View project documentation and architecture.",
      maxSummaryChars
    ),
    lines: rawLines.length,
  };
}

export default class NormalView implements View {
  private el = document.createElement("div");
  private _app: App;
  private renderSeq = 0;

  public constructor(app: App) {
    this._app = app;
    this.el.className = "tui-shell";
  }

  public mount(root: HTMLElement): void {
    root.append(this.el);
  }

  public unmount(): void {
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
    const isProjectsDir = dir === "/projects";
    const entries = fs.list(dir).filter((name) => name !== "read.md");
    if (entries.length === 0) return null;

    const orderedEntries = isProjectsDir
      ? [...entries].sort((a, b) => {
          const cleanA = a.endsWith("/") ? a.slice(0, -1) : a;
          const cleanB = b.endsWith("/") ? b.slice(0, -1) : b;
          const orderA = PROJECT_OVERRIDES[cleanA]?.order ?? 999;
          const orderB = PROJECT_OVERRIDES[cleanB]?.order ?? 999;
          return orderA !== orderB ? orderA - orderB : cleanA.localeCompare(cleanB);
        })
      : entries;

    const grid = document.createElement("div");
    grid.className = "tui-card-grid";

    for (const name of orderedEntries) {
      const isDir = name.endsWith("/");
      const clean = isDir ? name.slice(0, -1) : name;
      const targetPath = fs.join(dir, clean);
      const mdCandidate = isDir ? fs.join(targetPath, "read.md") : targetPath;
      const override = isProjectsDir ? PROJECT_OVERRIDES[clean] : undefined;
      const maxSummaryChars = override?.featured ? 220 : 115;
      const meta = extractCardMeta(
        fs.read(mdCandidate),
        clean,
        maxSummaryChars,
        override?.title
      );

      const card = document.createElement("a");
      card.className = "tui-card";
      if (override?.featured) {
        card.classList.add("tui-card--featured");
        if (override.featured === "primary") {
          card.classList.add("tui-card--featured-primary");
        }
      }
      card.href = "#" + encodeURI(targetPath);

      const header = document.createElement("div");
      header.className = "tui-card-header";

      const pathSpan = document.createElement("span");
      pathSpan.className = "tui-card-path";
      pathSpan.textContent = isDir ? `${clean}/` : clean;

      const tag = document.createElement("span");
      tag.className = "tui-card-tag";
      tag.textContent = override?.stack ?? (isDir ? "DIR" : "FILE");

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

      const footer = document.createElement("div");
      footer.className = "tui-card-footer";

      const fileInfo = document.createElement("span");
      fileInfo.className = "tui-card-fileinfo";
      const docName = isDir ? "read.md" : clean;
      fileInfo.textContent =
        meta.lines > 0 ? `${docName} · ${meta.lines} lines` : docName;

      const arrow = document.createElement("span");
      arrow.className = "tui-card-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "→";

      footer.append(fileInfo, arrow);

      card.append(header, body, footer);
      grid.append(card);
    }

    return { grid, count: orderedEntries.length };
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

    const hint = document.createElement("span");
    hint.className = "tui-status-hint";
    const kbd = document.createElement("kbd");
    kbd.textContent = "`";
    hint.append("press ", kbd, " for terminal");

    right.append(enc, hint);
    bar.append(left, right);
    return bar;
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

    header.append(this.breadcrumbs(path), meta);

    const body = document.createElement("div");
    body.className = "tui-panel-body";

    if (cards && !markdownEl) {
      body.append(cards.grid);
      const dirFooter = document.createElement("div");
      dirFooter.className = "tui-panel-footer";
      const displayDir = dir === "/" ? "~" : `~${dir}`;
      dirFooter.textContent = `-- ${cards.count} ${noun} in ${displayDir} --`;
      body.append(dirFooter);
    }
    if (markdownEl) {
      body.append(markdownEl);
    }
    if (cards && markdownEl && dir !== "/") {
      body.append(cards.grid);
    }

    panel.append(header, body);
    this.el.replaceChildren(panel, this.statusBar(path, detail));

    if (markdownEl) {
      await renderMermaid(markdownEl);
    }
  }
}
