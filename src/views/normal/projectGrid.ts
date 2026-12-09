import {
  type DescriptionPart,
  PROJECTS,
  type ProjectConfig,
  type ProjectVisualPreview,
} from "../../data/profile";
import { extractCardMeta } from "../../lib/cardMeta";
import type { VirtualFS } from "../../virtualFS";

export interface CardGridOptions {
  headingTag?: "h2" | "h3";
}

function createDescriptionParagraph(
  parts: readonly DescriptionPart[] | undefined,
  fallbackText: string,
): HTMLParagraphElement {
  const p = document.createElement("p");
  p.className = "card-desc";
  if (!parts || parts.length === 0) {
    p.textContent = fallbackText;
    return p;
  }
  for (const part of parts) {
    if (part.code) {
      const code = document.createElement("code");
      code.textContent = part.text;
      p.append(code);
    } else {
      p.append(document.createTextNode(part.text));
    }
  }
  return p;
}

function buildVisualFrame(preview: ProjectVisualPreview): HTMLElement {
  const frame = document.createElement("div");
  frame.className = "visual-frame";

  const bar = document.createElement("div");
  bar.className = "visual-frame-bar";

  const barLeft = document.createElement("span");
  if (preview.type === "chat") {
    barLeft.className = "visual-frame-title";
    const dots = document.createElement("span");
    dots.className = "visual-dots";
    dots.setAttribute("aria-hidden", "true");
    for (const cls of ["vdot vdot--green", "vdot", "vdot"]) {
      const dot = document.createElement("span");
      dot.className = cls;
      dots.append(dot);
    }
    barLeft.append(dots, " ", preview.frameTitle);
  } else {
    barLeft.textContent = preview.frameTitle;
  }

  const barRight = document.createElement("span");
  barRight.textContent = preview.frameMeta;
  bar.append(barLeft, barRight);

  const body = document.createElement("div");
  body.className = "visual-body";

  if (preview.type === "chat") {
    const chatRow = document.createElement("div");
    chatRow.className = "mock-chat-row";

    const sidebar = document.createElement("div");
    sidebar.className = "mock-sidebar";
    preview.threads.forEach((thread, idx) => {
      const item = document.createElement("span");
      if (idx === 0) {
        item.className = "active-thread";
        item.textContent = `▸ ${thread}`;
      } else {
        item.textContent = thread;
      }
      sidebar.append(item);
    });

    const msg = document.createElement("div");
    msg.className = "mock-msg";

    const userLabel = document.createElement("span");
    userLabel.className = "term-dim";
    userLabel.textContent = "User:";

    const assistantLabel = document.createElement("span");
    assistantLabel.className = "term-ok";
    assistantLabel.textContent = "Gemma 4:";

    const math = document.createElement("span");
    math.className = "math-rendered";
    math.textContent = preview.mathFormula;

    const slopeVar = document.createElement("em");
    slopeVar.textContent = preview.assistantSlopeVar;

    msg.append(
      userLabel,
      ` ${preview.userPrompt}`,
      document.createElement("br"),
      assistantLabel,
      ` ${preview.assistantPrefix}`,
      math,
      " where slope ",
      slopeVar,
      preview.assistantSuffix,
    );

    chatRow.append(sidebar, msg);

    const archStrip = document.createElement("div");
    archStrip.className = "arch-strip";
    preview.archNodes.forEach((node, idx) => {
      if (idx > 0) {
        const arrow = document.createElement("span");
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "→";
        archStrip.append(arrow);
      }
      const badge = document.createElement("span");
      badge.className = node.accent
        ? "arch-node arch-node--accent"
        : "arch-node";
      badge.textContent = node.label;
      archStrip.append(badge);
    });

    body.append(chatRow, archStrip);
  } else if (preview.type === "metrics") {
    const grid = document.createElement("div");
    grid.className = "ml-mini-grid";
    for (const cell of preview.cells) {
      const box = document.createElement("div");
      box.className = "ml-cell";
      const val = document.createElement("span");
      val.className = "ml-val";
      val.textContent = cell.value;
      const lbl = document.createElement("span");
      lbl.className = "ml-lbl";
      lbl.textContent = cell.label;
      box.append(val, lbl);
      grid.append(box);
    }
    body.append(grid);
  } else {
    const pre = document.createElement("div");
    pre.className = "term-preview-line";
    preview.lines.forEach((line, idx) => {
      if (idx > 0) pre.append(document.createElement("br"));
      if (line.prefix) {
        const prefixEl = document.createElement("span");
        if (line.prefixTone) prefixEl.className = `term-${line.prefixTone}`;
        prefixEl.textContent = line.prefix;
        pre.append(prefixEl, line.text);
      } else {
        const textEl = document.createElement("span");
        if (line.lineTone) textEl.className = `term-${line.lineTone}`;
        textEl.textContent = line.text;
        pre.append(textEl);
      }
    });
    body.append(pre);
  }

  frame.append(bar, body);
  return frame;
}

function buildFeaturedCard(
  slug: string,
  config: ProjectConfig,
  headingTag: "h2" | "h3",
  fallbackSummary: string,
): HTMLElement {
  const card = document.createElement("article");
  card.className = config.isLead ? "tui-card tui-card--lead" : "tui-card";

  const top = document.createElement("div");
  top.className = "card-top";

  const titleWrap = document.createElement("div");
  titleWrap.className = "card-title-wrap";

  const prompt = document.createElement("span");
  prompt.className = "card-prompt";
  prompt.setAttribute("aria-hidden", "true");
  prompt.textContent = ">";

  const titleEl = document.createElement(headingTag);
  titleEl.className = "card-title";
  const titleLink = document.createElement("a");
  titleLink.className = "card-link";
  titleLink.href = `#/projects/${encodeURIComponent(slug)}`;
  titleLink.textContent = config.title ?? slug;
  titleEl.append(titleLink);

  titleWrap.append(prompt, titleEl);

  const metaRight = document.createElement("div");
  metaRight.className = "card-meta-right";

  if (config.dateRange) {
    const dateEl = document.createElement("span");
    dateEl.className = "card-date";
    dateEl.textContent = config.dateRange;
    metaRight.append(dateEl);
  }

  if (config.statusLabel) {
    const pill = document.createElement("span");
    pill.className = `status-pill status-pill--${config.statusTone ?? "completed"}`;
    pill.textContent = config.statusLabel;
    metaRight.append(pill);
  }

  top.append(titleWrap, metaRight);

  const desc = createDescriptionParagraph(config.description, fallbackSummary);

  let proofEl: HTMLElement | null = null;
  if (config.proofHighlights && config.proofHighlights.length > 0) {
    proofEl = document.createElement("div");
    proofEl.className = "card-proof";
    for (const item of config.proofHighlights) {
      const span = document.createElement("span");
      span.textContent = item;
      proofEl.append(span);
    }
  }

  const pills = document.createElement("ul");
  pills.className = "card-pills";
  pills.setAttribute("role", "list");
  for (const tech of config.stackPills ?? []) {
    const li = document.createElement("li");
    li.className = "tui-skill-pill";
    li.textContent = tech;
    pills.append(li);
  }

  const footer = document.createElement("div");
  footer.className = "card-footer";

  const links = document.createElement("div");
  links.className = "card-links";
  for (const link of config.footerLinks ?? []) {
    const a = document.createElement("a");
    a.href = link.href;
    if (link.external) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    a.append(document.createTextNode(link.label));
    if (link.srSuffix) {
      const sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = ` ${link.srSuffix}`;
      a.append(sr);
    }
    links.append(a);
  }
  footer.append(links);

  if (!config.isLead) {
    const pathEl = document.createElement("span");
    pathEl.className = "card-date card-path-label";
    pathEl.textContent = `~/projects/${slug}`;
    footer.append(pathEl);
  }

  const visual = config.visualPreview
    ? buildVisualFrame(config.visualPreview)
    : null;

  if (config.isLead) {
    const leadLeft = document.createElement("div");
    leadLeft.className = "lead-left";
    leadLeft.append(top, desc);
    if (proofEl) leadLeft.append(proofEl);
    leadLeft.append(pills, footer);
    card.append(leadLeft);
    if (visual) card.append(visual);
  } else {
    card.append(top);
    if (visual) card.append(visual);
    card.append(desc, pills, footer);
  }

  return card;
}

/** Builds V2 cards for featured `/projects` entries or generic child entries. */
export function buildChildCards(
  fs: VirtualFS,
  dir: string,
  options?: CardGridOptions,
): { grid: HTMLElement; count: number } | null {
  const isProjectsDir = dir === "/projects";
  const headingTag = options?.headingTag ?? "h2";
  const rawEntries = fs.list(dir).filter((name) => name !== "read.md");
  if (rawEntries.length === 0) return null;

  const entries = isProjectsDir
    ? rawEntries
        .filter((entry) => {
          const clean = entry.endsWith("/") ? entry.slice(0, -1) : entry;
          return PROJECTS[clean]?.tier === "featured";
        })
        .sort((a, b) => {
          const cleanA = a.endsWith("/") ? a.slice(0, -1) : a;
          const cleanB = b.endsWith("/") ? b.slice(0, -1) : b;
          const orderA = PROJECTS[cleanA]?.order ?? 999;
          const orderB = PROJECTS[cleanB]?.order ?? 999;
          return orderA !== orderB
            ? orderA - orderB
            : cleanA.localeCompare(cleanB);
        })
    : rawEntries;

  if (entries.length === 0) return null;

  const grid = document.createElement("div");
  grid.className = "tui-card-grid";

  for (const name of entries) {
    const isDir = name.endsWith("/");
    const clean = isDir ? name.slice(0, -1) : name;
    const targetPath = fs.join(dir, clean);
    const mdCandidate = isDir ? fs.join(targetPath, "read.md") : targetPath;
    const config = isProjectsDir ? PROJECTS[clean] : undefined;
    const meta = extractCardMeta(
      fs.read(mdCandidate),
      clean,
      140,
      config?.title,
    );

    if (config && config.tier === "featured") {
      grid.append(buildFeaturedCard(clean, config, headingTag, meta.summary));
      continue;
    }

    const card = document.createElement("article");
    card.className = "tui-card";

    const top = document.createElement("div");
    top.className = "card-top";
    const titleWrap = document.createElement("div");
    titleWrap.className = "card-title-wrap";
    const prompt = document.createElement("span");
    prompt.className = "card-prompt";
    prompt.setAttribute("aria-hidden", "true");
    prompt.textContent = ">";
    const titleEl = document.createElement(headingTag);
    titleEl.className = "card-title";
    const titleLink = document.createElement("a");
    titleLink.className = "card-link";
    titleLink.href = "#" + encodeURI(targetPath);
    titleLink.textContent = meta.title;
    titleEl.append(titleLink);
    titleWrap.append(prompt, titleEl);

    const tag = document.createElement("span");
    tag.className = "status-pill status-pill--completed";
    tag.textContent = isDir ? "DIR" : "FILE";
    top.append(titleWrap, tag);

    const summary = document.createElement("p");
    summary.className = "card-desc";
    summary.textContent = config?.summary ?? meta.summary;

    const footer = document.createElement("div");
    footer.className = "card-footer";
    const pathEl = document.createElement("span");
    pathEl.className = "card-date card-path-label";
    pathEl.textContent = `~${targetPath}`;
    footer.append(pathEl);

    card.append(top, summary, footer);
    grid.append(card);
  }

  return { grid, count: entries.length };
}
