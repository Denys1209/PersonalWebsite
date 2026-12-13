import "../../styles/components/archive.css";
import {
  ALL_ARCHIVE_ENTRIES,
  ARCHIVE_FILTERS,
  ARCHIVED_BUILDS,
  type ArchiveCategory,
  type ArchiveEntry,
  type ArchiveFilter,
  EARLY_ROOTS,
} from "../../data/archive";
import { buildBreadcrumbs } from "./breadcrumbs";

interface RenderedArchiveRow {
  row: HTMLLIElement;
  branchEl: HTMLSpanElement;
  category: ArchiveCategory;
}

export interface ArchiveViewResult {
  panel: HTMLElement;
  statusDetail: string;
  onFilterChange: (callback: (detail: string) => void) => void;
}

function formatItemCount(count: number): string {
  return `${count} ${count === 1 ? "item" : "items"} shown`;
}

function buildSummaryElement(
  summary: ArchiveEntry["summary"],
): HTMLParagraphElement {
  const p = document.createElement("p");
  p.className = "archive-summary";
  if (typeof summary === "string") {
    p.textContent = summary;
    return p;
  }

  for (const segment of summary) {
    if (segment.code) {
      const code = document.createElement("code");
      code.textContent = segment.text;
      p.append(code);
    } else {
      p.append(document.createTextNode(segment.text));
    }
  }
  return p;
}

function buildArchiveRow(
  entry: ArchiveEntry,
  isRoot: boolean,
  isLast: boolean,
): RenderedArchiveRow {
  const row = document.createElement("li");
  row.className = "archive-row";
  row.dataset.cat = entry.category;

  const yearEl = document.createElement("span");
  yearEl.className = "archive-year";
  if (isRoot) {
    const badge = document.createElement("span");
    badge.className = "archive-roots-year";
    badge.textContent = entry.year;
    yearEl.append(badge);
  } else {
    yearEl.textContent = entry.year;
  }

  const nameEl = document.createElement("span");
  nameEl.className = "archive-name";
  const branchEl = document.createElement("span");
  branchEl.className = "archive-tree-branch";
  branchEl.setAttribute("aria-hidden", "true");
  branchEl.textContent = isLast ? "└─" : "├─";

  const rowLink = document.createElement("a");
  rowLink.className = "archive-row-link";
  rowLink.href = `#${encodeURI(entry.vfsPath)}`;
  rowLink.textContent = entry.name;

  const rowArrow = document.createElement("span");
  rowArrow.className = "archive-row-arrow";
  rowArrow.setAttribute("aria-hidden", "true");
  rowArrow.textContent = "→";

  nameEl.append(branchEl, rowLink, rowArrow);

  const detailEl = document.createElement("div");
  detailEl.className = "archive-detail";
  const pillRow = document.createElement("div");
  pillRow.className = "archive-pill-row";
  for (const tech of entry.stack) {
    const pill = document.createElement("span");
    pill.className = "archive-stack-pill";
    pill.textContent = tech;
    pillRow.append(pill);
  }
  detailEl.append(buildSummaryElement(entry.summary), pillRow);

  const actionsEl = document.createElement("span");
  actionsEl.className = "archive-actions";
  if (entry.status) {
    const statusPill = document.createElement("span");
    statusPill.className = `archive-status-pill archive-status-pill--${entry.status.tone}`;
    statusPill.textContent = entry.status.label;
    actionsEl.append(statusPill);
  }

  const repoLink = document.createElement("a");
  repoLink.className = "archive-repo-link";
  repoLink.href = entry.repoUrl;
  repoLink.target = "_blank";
  repoLink.rel = "noopener noreferrer";
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  const srContext = document.createElement("span");
  srContext.className = "sr-only";
  srContext.textContent = ` for ${entry.name} on GitHub`;
  repoLink.append("[repo ", arrow, "]", srContext);
  actionsEl.append(repoLink);

  row.append(yearEl, nameEl, detailEl, actionsEl);
  return { row, branchEl, category: entry.category };
}

function buildSectionHead(
  headingText: string,
  headingId: string,
  subtitleText: string,
  isRoots: boolean,
): HTMLDivElement {
  const head = document.createElement("div");
  head.className = "archive-section-head";

  const title = document.createElement("h2");
  title.id = headingId;
  title.className = isRoots
    ? "archive-section-title archive-section-title--roots"
    : "archive-section-title";
  title.textContent = headingText;

  const sub = document.createElement("span");
  sub.className = "archive-section-sub";
  sub.textContent = subtitleText;

  head.append(title, sub);
  return head;
}

function updateSectionRows(
  section: HTMLElement,
  rows: readonly RenderedArchiveRow[],
  filter: ArchiveFilter,
): number {
  const visible: RenderedArchiveRow[] = [];
  for (const item of rows) {
    const match = filter === "all" || item.category === filter;
    item.row.hidden = !match;
    if (match) visible.push(item);
  }

  for (const [index, item] of visible.entries()) {
    item.branchEl.textContent = index === visible.length - 1 ? "└─" : "├─";
  }

  section.hidden = visible.length === 0;
  return visible.length;
}

export function buildArchiveView(): ArchiveViewResult {
  const panel = document.createElement("section");
  panel.className = "tui-panel";

  const header = document.createElement("div");
  header.className = "tui-panel-header";

  const headerActions = document.createElement("div");
  headerActions.className = "tui-panel-header-actions";
  const meta = document.createElement("span");
  meta.className = "tui-panel-meta";
  meta.textContent = `DIR · ${ARCHIVED_BUILDS.length} ARCHIVED · ${EARLY_ROOTS.length} EARLY ROOTS`;
  headerActions.append(meta);
  header.append(buildBreadcrumbs("/archive"), headerActions);

  const body = document.createElement("div");
  body.className = "tui-panel-body archive-panel-body";

  // ---- Banner + Category Filter Chips ----
  const banner = document.createElement("div");
  banner.className = "archive-banner";

  const prompt = document.createElement("div");
  prompt.className = "archive-prompt";
  const userSpan = document.createElement("span");
  userSpan.className = "archive-prompt-user";
  userSpan.textContent = "guest@denys";
  const pathSpan = document.createElement("span");
  pathSpan.className = "archive-prompt-cwd";
  pathSpan.textContent = "~/archive";
  const cmdSpan = document.createElement("span");
  cmdSpan.className = "archive-prompt-cmd";
  cmdSpan.textContent = "ls -la";
  const cursor = document.createElement("span");
  cursor.className = "archive-prompt-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.textContent = "█";
  prompt.append(userSpan, ":", pathSpan, "$ ", cmdSpan, cursor);

  const bannerTop = document.createElement("div");
  bannerTop.className = "archive-banner-top";
  const h1 = document.createElement("h1");
  h1.className = "archive-title";
  h1.textContent = "Project Archive & Early Roots";
  const bannerMeta = document.createElement("span");
  bannerMeta.className = "archive-subtitle";
  bannerMeta.textContent = `2020 – 2026 · ${ALL_ARCHIVE_ENTRIES.length} repositories`;
  bannerTop.append(h1, bannerMeta);

  const desc = document.createElement("p");
  desc.className = "archive-desc";
  desc.textContent =
    "Completed apps, companion repositories, hardware tools, and early 2020–2021 experiments that trace my progression from console simulations to full-stack and local AI systems.";

  const filterBar = document.createElement("div");
  filterBar.className = "archive-filter-bar";
  filterBar.setAttribute("role", "group");
  filterBar.setAttribute("aria-label", "Filter archived projects");

  const liveRegion = document.createElement("p");
  liveRegion.className = "sr-only";
  liveRegion.setAttribute("aria-live", "polite");
  liveRegion.setAttribute("aria-atomic", "true");

  const filterButtons = new Map<ArchiveFilter, HTMLButtonElement>();
  for (const option of ARCHIVE_FILTERS) {
    const count =
      option.id === "all"
        ? ALL_ARCHIVE_ENTRIES.length
        : ALL_ARCHIVE_ENTRIES.filter((item) => item.category === option.id)
            .length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "archive-filter-chip";
    btn.dataset.filter = option.id;
    btn.setAttribute("aria-pressed", option.id === "all" ? "true" : "false");
    btn.textContent = `${option.label} (${count})`;
    filterBar.append(btn);
    filterButtons.set(option.id, btn);
  }

  banner.append(prompt, bannerTop, desc, filterBar, liveRegion);

  // ---- Section 1: Archived & Companion Builds ----
  const archiveSection = document.createElement("section");
  archiveSection.className = "archive-section";
  archiveSection.id = "archived-builds";
  archiveSection.setAttribute("aria-labelledby", "archive-list-heading");

  const dirBox = document.createElement("div");
  dirBox.className = "archive-dir-box";

  const dirHeader = document.createElement("div");
  dirHeader.className = "archive-dir-header";
  dirHeader.setAttribute("aria-hidden", "true");
  for (const colLabel of [
    "Year",
    "Directory",
    "Summary & Stack",
    "Status / Link",
  ]) {
    const col = document.createElement("span");
    col.textContent = colLabel;
    dirHeader.append(col);
  }

  const archiveList = document.createElement("ul");
  archiveList.className = "archive-list";
  const archiveRows = ARCHIVED_BUILDS.map((entry, idx) =>
    buildArchiveRow(entry, false, idx === ARCHIVED_BUILDS.length - 1),
  );
  archiveList.append(...archiveRows.map((item) => item.row));
  dirBox.append(dirHeader, archiveList);

  archiveSection.append(
    buildSectionHead(
      "Archived & Companion Builds",
      "archive-list-heading",
      `~/archive/ · ${ARCHIVED_BUILDS.length} projects · 2022–2026`,
      false,
    ),
    dirBox,
  );

  // ---- Section 2: Early Roots (2020–2021) ----
  const rootsSection = document.createElement("section");
  rootsSection.className = "archive-section";
  rootsSection.id = "early-roots";
  rootsSection.setAttribute("aria-labelledby", "roots-heading");

  const rootsBox = document.createElement("div");
  rootsBox.className = "archive-roots-box";

  const rootsNote = document.createElement("p");
  rootsNote.className = "archive-roots-note";
  rootsNote.textContent =
    "First public repositories built at ages 13–14 — console simulations and OOP experiments that started my path into systems engineering.";

  const rootsList = document.createElement("ul");
  rootsList.className = "archive-list";
  const rootsRows = EARLY_ROOTS.map((entry, idx) =>
    buildArchiveRow(entry, true, idx === EARLY_ROOTS.length - 1),
  );
  rootsList.append(...rootsRows.map((item) => item.row));
  rootsBox.append(rootsNote, rootsList);

  rootsSection.append(
    buildSectionHead(
      "Early Roots",
      "roots-heading",
      "~/archive/early-roots/ · 2020–2021 · age 13–14",
      true,
    ),
    rootsBox,
  );

  // ---- Back to Featured Footer Bar ----
  const backBar = document.createElement("div");
  backBar.className = "archive-back-bar";

  const backPrompt = document.createElement("span");
  backPrompt.className = "archive-section-sub";
  backPrompt.textContent = "Looking for my current flagship systems & AI work?";

  const backLink = document.createElement("a");
  backLink.className = "archive-back-chip";
  backLink.href = "#/projects";
  const backGlyph = document.createElement("span");
  backGlyph.className = "archive-back-glyph";
  backGlyph.setAttribute("aria-hidden", "true");
  backGlyph.textContent = "[←]";
  backLink.append(backGlyph, " back to ~/projects (5 featured)");

  backBar.append(backPrompt, backLink);

  body.append(banner, archiveSection, rootsSection, backBar);
  panel.append(header, body);

  let filterChangeListener: ((detail: string) => void) | null = null;

  for (const option of ARCHIVE_FILTERS) {
    const button = filterButtons.get(option.id);
    if (!button) continue;
    button.addEventListener("click", () => {
      for (const [id, chip] of filterButtons) {
        chip.setAttribute("aria-pressed", String(id === option.id));
      }

      const visibleCount =
        updateSectionRows(archiveSection, archiveRows, option.id) +
        updateSectionRows(rootsSection, rootsRows, option.id);

      const nextDetail = formatItemCount(visibleCount);
      filterChangeListener?.(nextDetail);

      liveRegion.textContent =
        option.id === "all"
          ? `Showing all ${visibleCount} repositories.`
          : `Showing ${visibleCount} ${option.label} ${visibleCount === 1 ? "repository" : "repositories"}.`;
    });
  }

  return {
    panel,
    statusDetail: formatItemCount(ALL_ARCHIVE_ENTRIES.length),
    onFilterChange: (callback) => {
      filterChangeListener = callback;
    },
  };
}
