import type { SkillGroup } from "../../data/profile";
import { renderMarkdown } from "../../lib/markdown";

export interface SectionHeadOptions {
  headingTag?: "h1" | "h2";
  headingId?: string;
}

/** Builds a dashed-bottom TUI section header with title and muted path subtitle. */
export function buildSectionHead(
  titleText: string,
  subtitleText: string,
  options?: SectionHeadOptions,
): HTMLElement {
  const head = document.createElement("div");
  head.className = "section-head";

  const heading = document.createElement(options?.headingTag ?? "h2");
  heading.className = "section-title";
  if (options?.headingId) heading.id = options.headingId;
  heading.textContent = titleText;

  const sub = document.createElement("span");
  sub.className = "section-sub";
  sub.textContent = subtitleText;

  head.append(heading, sub);
  return head;
}

/** Extracts the My Journey markdown paragraphs from the root read.md document. */
export function extractJourneyMarkdown(rawMd: string | undefined): string {
  if (!rawMd) return "";
  const lines = rawMd.split(/\r?\n/);
  let collecting = false;
  const collected: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!collecting) {
      if (/^##\s+.*my journey/i.test(trimmed)) {
        collecting = true;
      }
      continue;
    }

    if (trimmed === "---" || /^##\s+/.test(trimmed)) {
      break;
    }
    collected.push(line);
  }

  return collected.join("\n").trim();
}

/** Builds the ~/home Featured Projects wrapper around the 5 flagship cards. */
export function buildFeaturedProjectsSection(grid: HTMLElement): HTMLElement {
  const section = document.createElement("section");
  section.className = "section-block";
  section.id = "projects";
  section.setAttribute("aria-labelledby", "featured-heading");

  section.append(
    buildSectionHead(
      "Featured Projects",
      "~/projects · 5 flagship builds · systems, AI & full-stack",
      { headingId: "featured-heading" },
    ),
    grid,
  );
  return section;
}

interface JourneyMilestone {
  readonly period: string;
  readonly title: string;
  readonly detail: string;
  readonly current?: boolean;
}

const JOURNEY_MILESTONES: readonly JourneyMilestone[] = [
  {
    period: "2020–2021",
    title: "Early Roots · C++ & WinForms",
    detail: "First console simulations & OOP experiments at ages 13–14.",
  },
  {
    period: "2022–2024",
    title: "4 National & Intl Awards",
    detail: "2nd National AI, Infomatrix Silver, ISEF UA 4th & Genius Bronze.",
  },
  {
    period: "2021–2025",
    title: "Step IT Diploma & Anytour Lead",
    detail: "3-year diploma (11/12 Excellent) & 5-person .NET 8 capstone.",
  },
  {
    period: "2024–2026",
    title: "589/625 CAO Leaving Cert",
    detail: "Relocated to Ireland and completed Leaving Certificate honours.",
  },
  {
    period: "2026–Present",
    title: "QQI L5 Cloud & Local AI",
    detail: "Building .NET 9, Python gRPC & local Gemma 4 systems.",
    current: true,
  },
];

function buildJourneyMilestoneRail(): HTMLElement {
  const rail = document.createElement("aside");
  rail.className = "journey-rail";
  rail.setAttribute("aria-label", "Career milestones");

  const head = document.createElement("div");
  head.className = "journey-rail-head";

  const title = document.createElement("span");
  title.className = "journey-rail-title";
  title.textContent = "> milestones";

  const meta = document.createElement("span");
  meta.className = "journey-rail-meta";
  meta.textContent = "2020 – Present";

  head.append(title, meta);

  const list = document.createElement("ol");
  list.className = "journey-milestones";

  for (const item of JOURNEY_MILESTONES) {
    const li = document.createElement("li");
    li.className = item.current
      ? "journey-milestone journey-milestone--current"
      : "journey-milestone";

    const period = document.createElement("span");
    period.className = "journey-milestone-period";
    period.textContent = item.period;

    const heading = document.createElement("span");
    heading.className = "journey-milestone-title";
    heading.textContent = item.title;

    const detail = document.createElement("span");
    detail.className = "journey-milestone-detail";
    detail.textContent = item.detail;

    li.append(period, heading, detail);
    list.append(li);
  }

  rail.append(head, list);
  return rail;
}

/** Builds the My Journey prose card directly below Featured Projects. */
export async function buildJourneySection(
  rawReadmeMd: string | undefined,
): Promise<HTMLElement> {
  const section = document.createElement("section");
  section.className = "section-block";
  section.id = "readme";
  section.setAttribute("aria-labelledby", "readme-heading");

  const box = document.createElement("article");
  box.className = "readme-box";

  const journeyMd = extractJourneyMarkdown(rawReadmeMd);
  const prose = await renderMarkdown(journeyMd);
  prose.className = "readme-prose";

  box.append(prose, buildJourneyMilestoneRail());
  section.append(
    buildSectionHead("My Journey", "~/README.md · background & story", {
      headingId: "readme-heading",
    }),
    box,
  );
  return section;
}

/** Builds the trimmed daily-stack Technical Skills section. */
export function buildSkillsSection(skills: readonly SkillGroup[]): HTMLElement {
  const section = document.createElement("section");
  section.className = "section-block";
  section.setAttribute("aria-labelledby", "skills-heading");

  const stack = document.createElement("div");
  stack.className = "skills-stack";

  for (const group of skills) {
    const row = document.createElement("div");
    row.className = "tui-skill-row";

    const cat = document.createElement("div");
    cat.className = "skill-cat";
    const chevron = document.createElement("span");
    chevron.setAttribute("aria-hidden", "true");
    chevron.textContent = "> ";
    cat.append(chevron, group.category);

    const pills = document.createElement("ul");
    pills.className = "skill-pills";
    pills.setAttribute("role", "list");
    for (const item of group.items) {
      const li = document.createElement("li");
      li.className = "tui-skill-pill";
      li.textContent = item;
      pills.append(li);
    }

    row.append(cat, pills);
    stack.append(row);
  }

  section.append(
    buildSectionHead("Technical Skills", "~/skills · daily stack", {
      headingId: "skills-heading",
    }),
    stack,
  );
  return section;
}

/** Builds the compact 1-row archive navigation bar at the bottom of ~/home. */
export function buildArchiveLinkBar(summaryText: string): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "section-block";

  const bar = document.createElement("div");
  bar.className = "tui-archive-bar";

  const info = document.createElement("div");
  info.className = "tui-archive-bar-info";

  const title = document.createElement("span");
  title.className = "skill-cat";
  const chevron = document.createElement("span");
  chevron.setAttribute("aria-hidden", "true");
  chevron.textContent = "> ";
  title.append(chevron, "~/archive");

  const sub = document.createElement("span");
  sub.className = "section-sub";
  sub.textContent = summaryText;

  info.append(title, sub);

  const link = document.createElement("a");
  link.className = "tui-cta-chip";
  link.href = "#/archive";
  const glyph = document.createElement("span");
  glyph.className = "tui-cta-glyph";
  glyph.setAttribute("aria-hidden", "true");
  glyph.textContent = "[→]";
  link.append(glyph, " open ~/archive");

  bar.append(info, link);
  wrap.append(bar);
  return wrap;
}
