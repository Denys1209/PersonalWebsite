import cvUrl from "../../content/cv.pdf?url";
import { PROFILE } from "../../data/profile";

function makeCtaLink(
  glyph: string,
  label: string,
  href: string,
  options?: { primary?: boolean; download?: string; external?: boolean },
): HTMLAnchorElement {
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
}

export function buildHomeHero(
  projectCount: number,
  onOpenTerminal: () => void,
): HTMLElement {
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
  ascii.textContent = PROFILE.asciiBanner;

  const heading = document.createElement("h1");
  heading.className = "tui-hero-name";
  heading.textContent = PROFILE.name;

  const tagline = document.createElement("p");
  tagline.className = "tui-hero-tagline";
  tagline.textContent = PROFILE.tagline;

  const ctaBar = document.createElement("div");
  ctaBar.className = "tui-cta-bar";

  const termBtn = document.createElement("button");
  termBtn.type = "button";
  termBtn.className = "tui-cta-chip";
  const termGlyph = document.createElement("span");
  termGlyph.className = "tui-cta-glyph";
  termGlyph.setAttribute("aria-hidden", "true");
  termGlyph.textContent = "[>_]";
  termBtn.append(termGlyph, " terminal");
  termBtn.addEventListener("click", onOpenTerminal);

  ctaBar.append(
    makeCtaLink("→", "projects", "#/projects", { primary: true }),
    makeCtaLink("↓", "cv.pdf", cvUrl, { download: "cv.pdf" }),
    makeCtaLink("✉", "email", `mailto:${PROFILE.email}`),
    termBtn,
    makeCtaLink("↗", "github", PROFILE.githubUrl, {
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

  addSpecRow("role", PROFILE.role);
  addSpecRow("location", PROFILE.location);
  addSpecRow("focus", PROFILE.focus);
  addSpecRow("core", PROFILE.coreStack);
  addSpecRow("projects", [
    document.createTextNode(`${projectCount} documented in `),
    projectsLink,
  ]);
  addSpecRow("status", PROFILE.status.toLowerCase());

  const swatches = document.createElement("div");
  swatches.className = "tui-spec-swatches";
  swatches.setAttribute("aria-hidden", "true");
  for (const color of PROFILE.swatches) {
    const block = document.createElement("span");
    block.className = "tui-swatch";
    block.style.backgroundColor = color;
    swatches.append(block);
  }

  spec.append(specHeader, dl, swatches);
  hero.append(left, spec);
  return hero;
}

export function enhanceSkillLists(container: HTMLElement): void {
  const headings = Array.from(container.querySelectorAll("h2"));
  const skillsHeading = headings.find((h) =>
    h.textContent?.toLowerCase().includes("technical skills"),
  );
  if (!skillsHeading) return;

  const list = skillsHeading.nextElementSibling;
  if (list?.tagName !== "UL") return;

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
