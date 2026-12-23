import {
  ARCHIVED_BUILDS,
  type ArchiveEntry,
  EARLY_ROOTS,
} from "../data/archive";
import { getFeaturedProjectSlugs, PROJECTS } from "../data/profile";
import type { TerminalContext } from "./command";

export type StatusTone =
  | "active"
  | "award"
  | "completed"
  | "archived"
  | "roots";

export interface CatalogEntry {
  slug: string;
  title: string;
  period: string;
  status: string;
  statusTone: StatusTone;
  summary: string;
  stack: readonly string[];
  repo: string;
  path: string;
}

function flattenSummary(
  parts: string | readonly { text: string }[] | undefined,
): string {
  if (!parts) return "";
  if (typeof parts === "string") return parts;
  return parts.map((part) => part.text).join("");
}

function archiveEntryToCatalog(
  entry: ArchiveEntry,
  fallbackStatus: { label: string; tone: StatusTone },
): CatalogEntry {
  return {
    slug: entry.id,
    title: entry.name,
    period: entry.year,
    status: entry.status?.label ?? fallbackStatus.label,
    statusTone: entry.status?.tone ?? fallbackStatus.tone,
    summary: flattenSummary(entry.summary),
    stack: entry.stack,
    repo: entry.repoUrl,
    path: entry.vfsPath,
  };
}

export const FEATURED_CATALOG: readonly CatalogEntry[] =
  getFeaturedProjectSlugs().map((slug) => {
    const cfg = PROJECTS[slug];
    return {
      slug,
      title: cfg.title ?? slug,
      period: cfg.dateRange ?? "",
      status: cfg.statusLabel ?? "Completed",
      statusTone: cfg.statusTone ?? "completed",
      summary: flattenSummary(cfg.description),
      stack: cfg.stackPills ?? [],
      repo: cfg.repo,
      path: `/projects/${slug}`,
    };
  });

export const ARCHIVE_CATALOG: readonly CatalogEntry[] = ARCHIVED_BUILDS.map(
  (entry) =>
    archiveEntryToCatalog(entry, { label: "Archived", tone: "archived" }),
);

export const EARLY_ROOTS_CATALOG: readonly CatalogEntry[] = EARLY_ROOTS.map(
  (entry) =>
    archiveEntryToCatalog(entry, { label: "Early Root", tone: "roots" }),
);

export function renderCatalogSection(
  terminal: TerminalContext,
  options: {
    heading: string;
    subtitle: string;
    entries: readonly CatalogEntry[];
    tone?: "featured" | "archive" | "roots";
  },
): HTMLElement {
  const section = document.createElement("div");
  section.className = "terminal-catalog-section";
  if (options.tone === "roots") {
    section.classList.add("terminal-catalog-section--roots");
  }

  const head = document.createElement("div");
  head.className = "terminal-catalog-head";

  const title = document.createElement("span");
  title.className = "terminal-catalog-heading";
  title.textContent = options.heading;

  const sub = document.createElement("span");
  sub.className = "terminal-catalog-sub";
  sub.textContent = options.subtitle;

  head.append(title, sub);
  section.append(head);

  for (const entry of options.entries) {
    const item = document.createElement("div");
    item.className = "terminal-catalog-item";

    const top = document.createElement("div");
    top.className = "terminal-catalog-top";

    const nameWrap = document.createElement("div");
    nameWrap.className = "terminal-catalog-name-wrap";

    const slug = document.createElement("span");
    slug.className = "terminal-catalog-slug";
    slug.textContent = `> ${entry.slug}`;

    nameWrap.append(slug);

    const trimmedTitle = entry.title.startsWith(`${entry.slug} — `)
      ? entry.title.slice(entry.slug.length + 3)
      : entry.title;
    if (trimmedTitle && trimmedTitle !== entry.slug) {
      const entryTitle = document.createElement("span");
      entryTitle.className = "terminal-catalog-title";
      entryTitle.textContent = `— ${trimmedTitle}`;
      nameWrap.append(entryTitle);
    }

    const meta = document.createElement("div");
    meta.className = "terminal-catalog-meta";

    const period = document.createElement("span");
    period.className = "terminal-catalog-period";
    period.textContent = entry.period;

    const pill = document.createElement("span");
    pill.className = `terminal-status-pill terminal-status-pill--${entry.statusTone}`;
    pill.textContent = entry.status;

    meta.append(period, pill);
    top.append(nameWrap, meta);

    const summary = document.createElement("p");
    summary.className = "terminal-catalog-summary";
    summary.textContent = entry.summary;

    const stackRow = document.createElement("div");
    stackRow.className = "terminal-skill-tags";
    for (const tech of entry.stack) {
      const chip = document.createElement("span");
      chip.className = "terminal-skill-pill";
      chip.textContent = tech;
      stackRow.append(chip);
    }

    const actions = document.createElement("div");
    actions.className = "terminal-catalog-actions";

    const cdBtn = document.createElement("button");
    cdBtn.type = "button";
    cdBtn.className = "terminal-action-btn";
    cdBtn.textContent = `cd ~${entry.path}`;
    cdBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      void terminal.runCommand(`cd ~${entry.path}`);
    });

    const catBtn = document.createElement("button");
    catBtn.type = "button";
    catBtn.className = "terminal-action-btn";
    catBtn.textContent = "cat read.md";
    catBtn.setAttribute("aria-label", `cat read.md for ${entry.slug}`);
    catBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      void terminal.runCommand(`cat ~${entry.path}/read.md`);
    });

    const repoLink = document.createElement("a");
    repoLink.className = "terminal-action-link";
    repoLink.href = entry.repo;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.textContent = "[repo ↗]";
    repoLink.setAttribute("aria-label", `[repo ↗] ${entry.slug}`);

    actions.append(cdBtn, catBtn, repoLink);
    item.append(top, summary, stackRow, actions);
    section.append(item);
  }

  return section;
}
