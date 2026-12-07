import type App from "../app";
import cvUrl from "../content/cv.pdf?url";
import { renderMarkdown } from "../lib/markdown";
import { renderMermaid } from "../lib/mermaid";
import type { View } from "./view";

const ASCII_BANNER = [
  "██████╗ ███████╗███╗   ██╗██╗   ██╗███████╗",
  "██╔══██╗██╔════╝████╗  ██║╚██╗ ██╔╝██╔════╝",
  "██║  ██║█████╗  ██╔██╗ ██║ ╚████╔╝ ███████╗",
  "██║  ██║██╔══╝  ██║╚██╗██║  ╚██╔╝  ╚════██║",
  "██████╔╝███████╗██║ ╚████║   ██║   ███████║",
  "╚═════╝ ╚══════╝╚═╝  ╚═══╝   ╚═╝   ╚══════╝",
].join("\n");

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

const PROJECT_REPOS: Record<string, string> = {
  "ai-chat": "https://github.com/Denys1209/AI-web-chat",
  "skin-cancer-detection": "https://github.com/Denys1209/Cancer-Detection",
  "eco-instagram": "https://github.com/Denys1209/EcoInstagram",
  "ai-agent": "https://github.com/Denys1209/ai-agent",
  "diplom-web-api": "https://github.com/Diplom-2024-step/DiplomWebApi",
  "diplom-website": "https://github.com/Diplom-2024-step/diplom-website",
  "quote-craft": "https://github.com/Denys1209/QuoteCraft",
  "web-api-for-hikka": "https://github.com/Hikka-to/WebApiForHikka",
};

const PROJECT_OVERRIDES: Record<string, ProjectOverride> = {
  "ai-chat": {
    stack: "C# · Python · Next.js",
    featured: "secondary",
    order: 0,
  },
  "skin-cancer-detection": {
    title: "AI-Powered Skin Cancer Detection",
    stack: "Flutter · AI/ML",
    order: 1,
  },
  "eco-instagram": {
    title: "EcoInstagram — Pollution Mapping",
    stack: "Flutter · Firebase",
    order: 2,
  },
  "ai-agent": {
    title: "Local AI Code Agent",
    stack: "Python · gRPC",
    order: 3,
  },
  "diplom-web-api": {
    stack: ".NET 8",
    order: 4,
  },
  "diplom-website": {
    stack: "Next.js · TS",
    order: 5,
  },
  "quote-craft": {
    stack: "Next.js · HeroUI",
    order: 6,
  },
  "web-api-for-hikka": {
    title: "Hikka-to Web API",
    stack: ".NET 8",
    order: 7,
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

    const useFeaturedLayout =
      isProjectsDir && (orderedEntries.length === 7 || orderedEntries.length === 8);

    for (const name of orderedEntries) {
      const isDir = name.endsWith("/");
      const clean = isDir ? name.slice(0, -1) : name;
      const targetPath = fs.join(dir, clean);
      const mdCandidate = isDir ? fs.join(targetPath, "read.md") : targetPath;
      const override = isProjectsDir ? PROJECT_OVERRIDES[clean] : undefined;
      const featuredMode = useFeaturedLayout ? override?.featured : undefined;
      const maxSummaryChars = featuredMode ? 220 : 115;
      const meta = extractCardMeta(
        fs.read(mdCandidate),
        clean,
        maxSummaryChars,
        override?.title
      );

      const card = document.createElement("a");
      card.className = "tui-card";
      if (featuredMode) {
        card.classList.add("tui-card--featured");
        if (featuredMode === "primary") {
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
    sep.className = "tui-status-sep tui-status-detail-sep";
    sep.textContent = "│";

    const detailEl = document.createElement("span");
    detailEl.className = "tui-status-detail";
    detailEl.textContent = detail;

    left.append(pill, pathEl, sep, detailEl);

    const right = document.createElement("div");
    right.className = "tui-status-right";

    const enc = document.createElement("span");
    enc.className = "tui-status-enc";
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

  private homeHero(): HTMLElement {
    const hero = document.createElement("section");
    hero.className = "tui-hero";
    hero.setAttribute("aria-label", "Developer introduction");

    // ---- Left Column: Prompt, ASCII banner, heading, tagline, CTA chips ----
    const left = document.createElement("div");
    left.className = "tui-hero-left";

    const prompt = document.createElement("div");
    prompt.className = "tui-hero-prompt";
    const userHost = document.createElement("span");
    userHost.className = "tui-prompt-user";
    userHost.textContent = "guest@denys";
    const sep = document.createElement("span");
    sep.className = "tui-prompt-sep";
    sep.textContent = ":";
    const cwd = document.createElement("span");
    cwd.className = "tui-prompt-cwd";
    cwd.textContent = "~";
    const dollar = document.createElement("span");
    dollar.className = "tui-prompt-dollar";
    dollar.textContent = "$ ";
    const cmd = document.createElement("span");
    cmd.className = "tui-prompt-cmd";
    cmd.textContent = "whoami";
    const cursor = document.createElement("span");
    cursor.className = "tui-cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.textContent = "█";
    prompt.append(userHost, sep, cwd, dollar, cmd, cursor);

    const ascii = document.createElement("pre");
    ascii.className = "tui-ascii";
    ascii.setAttribute("aria-hidden", "true");
    ascii.textContent = ASCII_BANNER;

    const heading = document.createElement("h1");
    heading.className = "tui-hero-name";
    heading.textContent = "Denys Ilchenko";

    const tagline = document.createElement("p");
    tagline.className = "tui-hero-tagline";
    tagline.textContent =
      "Full-stack, mobile & cloud software developer — C#, Python, TypeScript, Next.js.";

    const ctaBar = document.createElement("div");
    ctaBar.className = "tui-cta-bar";

    const makeCtaLink = (
      glyph: string,
      label: string,
      href: string,
      options?: { primary?: boolean; download?: string; external?: boolean },
    ): HTMLAnchorElement => {
      const a = document.createElement("a");
      a.className = options?.primary
        ? "tui-cta-chip tui-cta-chip--primary"
        : "tui-cta-chip";
      a.href = href;
      if (options?.download) a.download = options.download;
      if (options?.external) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      const g = document.createElement("span");
      g.className = "tui-cta-glyph";
      g.setAttribute("aria-hidden", "true");
      g.textContent = `[${glyph}]`;
      a.append(g, " ", label);
      return a;
    };

    const termBtn = document.createElement("button");
    termBtn.type = "button";
    termBtn.className = "tui-cta-chip";
    const termGlyph = document.createElement("span");
    termGlyph.className = "tui-cta-glyph";
    termGlyph.setAttribute("aria-hidden", "true");
    termGlyph.textContent = "[>_]";
    termBtn.append(termGlyph, " terminal");
    termBtn.addEventListener("click", () => {
      this._app.setMode("terminal");
    });

    ctaBar.append(
      makeCtaLink("→", "projects", "#/projects", { primary: true }),
      makeCtaLink("↓", "cv.pdf", cvUrl, { download: "cv.pdf" }),
      makeCtaLink("✉", "email", "mailto:dentef767@gmail.com"),
      termBtn,
      makeCtaLink("↗", "github", "https://github.com/Denys1209", {
        external: true,
      }),
    );

    left.append(prompt, ascii, heading, tagline, ctaBar);

    // ---- Right Column: Neofetch System Spec Card ----
    const spec = document.createElement("aside");
    spec.className = "tui-hero-spec";
    spec.setAttribute("aria-label", "Developer system summary");

    const specHeader = document.createElement("div");
    specHeader.className = "tui-spec-header";

    const host = document.createElement("span");
    host.className = "tui-spec-host";
    host.textContent = "denys@ireland";

    const badge = document.createElement("span");
    badge.className = "tui-status-badge";
    const dot = document.createElement("span");
    dot.className = "tui-status-dot";
    dot.setAttribute("aria-hidden", "true");
    dot.textContent = "●";
    badge.append(dot, " OPEN TO WORK");

    specHeader.append(host, badge);

    const projectCount = this._app.fs
      .list("/projects")
      .filter((name) => name !== "read.md").length;

    const dl = document.createElement("dl");
    dl.className = "tui-spec-list";

    const addSpecRow = (key: string, value: string | Node[]) => {
      const row = document.createElement("div");
      row.className = "tui-spec-row";
      const dt = document.createElement("dt");
      dt.className = "tui-spec-key";
      dt.textContent = key;
      const dd = document.createElement("dd");
      dd.className = "tui-spec-val";
      if (typeof value === "string") {
        dd.textContent = value;
      } else {
        dd.append(...value);
      }
      row.append(dt, dd);
      dl.append(row);
    };

    const projectsLink = document.createElement("a");
    projectsLink.href = "#/projects";
    projectsLink.className = "tui-spec-link";
    projectsLink.textContent = "~/projects";

    addSpecRow("role", "Software Developer (Full-Stack & Cloud)");
    addSpecRow("location", "Co. Mayo, Ireland (Remote / Relocation)");
    addSpecRow("focus", "Cloud Computing & Software Architecture");
    addSpecRow("core", "C#, Python, TypeScript, Next.js, Flutter");
    addSpecRow("projects", [
      document.createTextNode(`${projectCount} documented in `),
      projectsLink,
    ]);
    addSpecRow("status", "open to work & internships");

    const swatches = document.createElement("div");
    swatches.className = "tui-spec-swatches";
    swatches.setAttribute("aria-hidden", "true");
    const palette = [
      "#262c36",
      "#f85149",
      "#3fb950",
      "#d29922",
      "#58a6ff",
      "#bc8cff",
      "#39c5cf",
      "#e6edf3",
    ];
    for (const color of palette) {
      const block = document.createElement("span");
      block.className = "tui-swatch";
      block.style.backgroundColor = color;
      swatches.append(block);
    }

    spec.append(specHeader, dl, swatches);
    hero.append(left, spec);
    return hero;
  }

  private enhanceSkillLists(container: HTMLElement): void {
    const headings = Array.from(container.querySelectorAll("h2"));
    const skillsHeading = headings.find((h) =>
      (h.textContent ?? "").toLowerCase().includes("technical skills"),
    );
    if (!skillsHeading) return;

    const list = skillsHeading.nextElementSibling;
    if (!list || list.tagName !== "UL") return;

    list.classList.add("tui-skills-list");

    for (const li of Array.from(list.children)) {
      if (li.tagName !== "LI") continue;
      const strong = li.querySelector("strong");
      if (!strong) continue;

      const labelText = (strong.textContent ?? "").replace(/:$/, "").trim();
      const rawItems = (li.textContent ?? "")
        .slice((strong.textContent ?? "").length)
        .replace(/^:\s*/, "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      if (!labelText || rawItems.length === 0) continue;

      li.className = "tui-skill-row";
      const category = document.createElement("span");
      category.className = "tui-skill-category";
      category.textContent = labelText;

      const tags = document.createElement("div");
      tags.className = "tui-skill-tags";
      for (const item of rawItems) {
        const pill = document.createElement("span");
        pill.className = "tui-skill-pill";
        pill.textContent = item;
        tags.append(pill);
      }

      li.replaceChildren(category, tags);
    }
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
    const projectRepoUrl = projectMatch ? PROJECT_REPOS[projectMatch[1]] : undefined;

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

    header.append(this.breadcrumbs(path), headerActions);

    const body = document.createElement("div");
    body.className = "tui-panel-body";

    if (path === "/") {
      body.append(this.homeHero());
    }
    if (cards && !markdownEl) {
      body.append(cards.grid);
      const dirFooter = document.createElement("div");
      dirFooter.className = "tui-panel-footer";
      const displayDir = dir === "/" ? "~" : `~${dir}`;
      dirFooter.textContent = `-- ${cards.count} ${noun} in ${displayDir} --`;
      body.append(dirFooter);
    }
    if (markdownEl) {
      if (path === "/") {
        this.enhanceSkillLists(markdownEl);
      }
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
