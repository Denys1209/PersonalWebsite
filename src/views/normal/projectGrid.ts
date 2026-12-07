import { PROJECTS } from "../../data/profile";
import { extractCardMeta } from "../../lib/cardMeta";
import type { VirtualFS } from "../../virtualFS";

export function computeFeaturedModes(
  count: number,
): Map<number, "primary" | "secondary"> {
  const modes = new Map<number, "primary" | "secondary">();
  const remainder = count % 3;
  const isOdd = count % 2 === 1;

  if (remainder === 2 && count >= 2) {
    // 1 flagship card spans 2 cols on 3-col desktop -> (count + 1) % 3 === 0
    modes.set(0, isOdd ? "primary" : "secondary");
  } else if (remainder === 1 && count >= 4) {
    // 2 non-adjacent flagship cards span 2 cols on 3-col desktop -> (count + 2) % 3 === 0
    modes.set(0, isOdd ? "primary" : "secondary");
    modes.set(2, "secondary");
  }

  return modes;
}

export function buildChildCards(
  fs: VirtualFS,
  dir: string,
): { grid: HTMLElement; count: number } | null {
  const isProjectsDir = dir === "/projects";
  const entries = fs.list(dir).filter((name) => name !== "read.md");
  if (entries.length === 0) return null;

  const orderedEntries = isProjectsDir
    ? [...entries].sort((a, b) => {
        const cleanA = a.endsWith("/") ? a.slice(0, -1) : a;
        const cleanB = b.endsWith("/") ? b.slice(0, -1) : b;
        const orderA = PROJECTS[cleanA]?.order ?? 999;
        const orderB = PROJECTS[cleanB]?.order ?? 999;
        return orderA !== orderB
          ? orderA - orderB
          : cleanA.localeCompare(cleanB);
      })
    : entries;

  const grid = document.createElement("div");
  grid.className = "tui-card-grid";

  const featuredModes = isProjectsDir
    ? computeFeaturedModes(orderedEntries.length)
    : null;

  for (const [index, name] of orderedEntries.entries()) {
    const isDir = name.endsWith("/");
    const clean = isDir ? name.slice(0, -1) : name;
    const targetPath = fs.join(dir, clean);
    const mdCandidate = isDir ? fs.join(targetPath, "read.md") : targetPath;
    const config = isProjectsDir ? PROJECTS[clean] : undefined;
    const featuredMode = featuredModes?.get(index);
    const maxSummaryChars = featuredMode ? 220 : 115;
    const meta = extractCardMeta(
      fs.read(mdCandidate),
      clean,
      maxSummaryChars,
      config?.title,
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
    tag.textContent = config?.tag ?? (isDir ? "DIR" : "FILE");

    header.append(pathSpan, tag);

    const body = document.createElement("div");
    body.className = "tui-card-body";

    const title = document.createElement("h2");
    title.className = "tui-card-title";
    title.textContent = meta.title;

    const summary = document.createElement("p");
    summary.className = "tui-card-summary";
    summary.textContent = config?.summary ?? meta.summary;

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
