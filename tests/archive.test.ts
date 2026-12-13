// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/app";
import {
  ALL_ARCHIVE_ENTRIES,
  ARCHIVED_BUILDS,
  EARLY_ROOTS,
} from "../src/data/archive";
import { buildArchiveView } from "../src/views/normal/archiveView";

describe("Archive dataset", () => {
  it("contains exact 6 archived builds + 3 early roots = 9 items with no lang repo", () => {
    expect(ARCHIVED_BUILDS).toHaveLength(6);
    expect(EARLY_ROOTS).toHaveLength(3);
    expect(ALL_ARCHIVE_ENTRIES).toHaveLength(9);

    expect(ARCHIVED_BUILDS.map((entry) => entry.id)).toEqual([
      "quote-craft",
      "diplom-website",
      "web-api-for-hikka",
      "language-of-programming",
      "pd280-manager-studio",
      "help-veteranam",
    ]);
    expect(EARLY_ROOTS.map((entry) => entry.id)).toEqual([
      "artificial-life",
      "country-game",
      "tropico-console",
    ]);

    for (const entry of ALL_ARCHIVE_ENTRIES) {
      expect(entry.id).not.toBe("lang");
      expect(entry.name.toLowerCase()).not.toBe("lang");
      expect(entry.repoUrl).not.toMatch(/\/lang(?:\/|$)/i);
    }
  });

  it("keeps quote-craft as Completed with GitHub repo only and no Live/Vercel demo", () => {
    const quoteCraft = ARCHIVED_BUILDS.find(
      (entry) => entry.id === "quote-craft",
    );
    expect(quoteCraft).toBeDefined();
    expect(quoteCraft?.status).toEqual({
      label: "Completed",
      tone: "completed",
    });
    expect(quoteCraft?.repoUrl).toBe("https://github.com/Denys1209/QuoteCraft");

    const helpVeteranam = ARCHIVED_BUILDS.find(
      (entry) => entry.id === "help-veteranam",
    );
    expect(helpVeteranam?.stack).toEqual(["PHP", "Laravel", "Filament", "SQL"]);
  });
});

describe("buildArchiveView()", () => {
  it("renders breadcrumbs, single h1, 9 entries, and no Live/Vercel link on quote-craft", () => {
    const { panel, statusDetail } = buildArchiveView();
    expect(statusDetail).toBe("9 items shown");

    expect(panel.querySelectorAll("h1")).toHaveLength(1);
    expect(panel.querySelector("h1")?.textContent).toBe(
      "Project Archive & Early Roots",
    );
    expect(panel.querySelector(".tui-panel-meta")?.textContent).toBe(
      "DIR · 6 ARCHIVED · 3 EARLY ROOTS",
    );

    const crumbs = panel.querySelector(".breadcrumbs");
    expect(crumbs?.textContent).toBe("~/home/archive");

    const quoteRow = panel
      .querySelectorAll<HTMLLIElement>("#archived-builds .archive-row")
      .item(0);
    expect(quoteRow.textContent).toContain("quote-craft");
    expect(quoteRow.textContent).toContain("Completed");
    expect(quoteRow.textContent).not.toContain("Live");
    const quoteLinks = Array.from(quoteRow.querySelectorAll("a"));
    expect(quoteLinks).toHaveLength(2);
    expect(quoteLinks[0].className).toBe("archive-row-link");
    expect(quoteLinks[0].getAttribute("href")).toBe("#/archive/quote-craft");
    expect(quoteLinks[1].className).toBe("archive-repo-link");
    expect(quoteLinks[1].href).toBe("https://github.com/Denys1209/QuoteCraft");
    expect(quoteLinks[1].href).not.toContain("vercel");

    const backLink =
      panel.querySelector<HTMLAnchorElement>(".archive-back-chip");
    expect(backLink?.getAttribute("href")).toBe("#/projects");
    expect(backLink?.textContent).toBe("[←] back to ~/projects (5 featured)");
  });

  it("renders a primary detail link and independent [repo ↗] link on every archive and early-roots row", () => {
    const { panel } = buildArchiveView();
    const archiveRows = Array.from(
      panel.querySelectorAll<HTMLLIElement>("#archived-builds .archive-row"),
    );
    const rootRows = Array.from(
      panel.querySelectorAll<HTMLLIElement>("#early-roots .archive-row"),
    );

    expect(archiveRows).toHaveLength(ARCHIVED_BUILDS.length);
    expect(rootRows).toHaveLength(EARLY_ROOTS.length);

    archiveRows.forEach((row, idx) => {
      const entry = ARCHIVED_BUILDS[idx];
      const primary =
        row.querySelector<HTMLAnchorElement>("a.archive-row-link");
      const repo = row.querySelector<HTMLAnchorElement>("a.archive-repo-link");
      expect(primary?.getAttribute("href")).toBe(`#/archive/${entry.id}`);
      expect(primary?.textContent).toBe(entry.name);
      const arrow = row.querySelector(".archive-row-arrow");
      expect(arrow?.textContent).toBe("→");
      expect(arrow?.getAttribute("aria-hidden")).toBe("true");
      expect(repo?.href).toBe(entry.repoUrl);
      expect(repo?.target).toBe("_blank");
      expect(repo?.rel).toBe("noopener noreferrer");
      expect(primary).not.toBe(repo);
    });

    rootRows.forEach((row, idx) => {
      const entry = EARLY_ROOTS[idx];
      const primary =
        row.querySelector<HTMLAnchorElement>("a.archive-row-link");
      const repo = row.querySelector<HTMLAnchorElement>("a.archive-repo-link");
      expect(primary?.getAttribute("href")).toBe(
        `#/archive/early-roots/${entry.id}`,
      );
      expect(primary?.textContent).toBe(entry.name);
      const arrow = row.querySelector(".archive-row-arrow");
      expect(arrow?.textContent).toBe("→");
      expect(arrow?.getAttribute("aria-hidden")).toBe("true");
      expect(repo?.href).toBe(entry.repoUrl);
      expect(repo?.target).toBe("_blank");
      expect(repo?.rel).toBe("noopener noreferrer");
      expect(primary).not.toBe(repo);
    });
  });

  it("filters rows, toggles section visibility, updates tree connectors, and notifies live count", () => {
    const { panel, onFilterChange } = buildArchiveView();
    const updates: string[] = [];
    onFilterChange((detail) => updates.push(detail));

    const filterGroup = panel.querySelector('[role="group"]');
    expect(filterGroup?.getAttribute("aria-label")).toBe(
      "Filter archived projects",
    );

    const buttons = Array.from(
      panel.querySelectorAll<HTMLButtonElement>(".archive-filter-chip"),
    );
    expect(buttons.map((b) => b.textContent)).toEqual([
      "all (9)",
      "web / backend (4)",
      "systems / hardware (2)",
      "early-roots (3)",
    ]);
    expect(buttons.map((b) => b.getAttribute("aria-pressed"))).toEqual([
      "true",
      "false",
      "false",
      "false",
    ]);

    const archiveSection = panel.querySelector<HTMLElement>("#archived-builds");
    const rootsSection = panel.querySelector<HTMLElement>("#early-roots");
    const liveRegion = panel.querySelector<HTMLElement>('[aria-live="polite"]');
    expect(archiveSection).not.toBeNull();
    expect(rootsSection).not.toBeNull();
    expect(liveRegion).not.toBeNull();

    const visibleBranches = (section: HTMLElement | null) =>
      Array.from(section?.querySelectorAll<HTMLLIElement>(".archive-row") ?? [])
        .filter((row) => !row.hidden)
        .map((row) => ({
          name: row.querySelector(".archive-name")?.textContent ?? "",
          branch: row.querySelector(".archive-tree-branch")?.textContent ?? "",
          ariaHidden: row
            .querySelector(".archive-tree-branch")
            ?.getAttribute("aria-hidden"),
        }));

    // Filter: web / backend (4)
    buttons[1].click();
    expect(buttons.map((b) => b.getAttribute("aria-pressed"))).toEqual([
      "false",
      "true",
      "false",
      "false",
    ]);
    expect(archiveSection?.hidden).toBe(false);
    expect(rootsSection?.hidden).toBe(true);
    expect(visibleBranches(archiveSection).map((r) => r.branch)).toEqual([
      "├─",
      "├─",
      "├─",
      "└─",
    ]);
    expect(updates.at(-1)).toBe("4 items shown");
    expect(liveRegion?.textContent).toBe(
      "Showing 4 web / backend repositories.",
    );

    // Filter: systems / hardware (2)
    buttons[2].click();
    expect(archiveSection?.hidden).toBe(false);
    expect(rootsSection?.hidden).toBe(true);
    expect(visibleBranches(archiveSection).map((r) => r.branch)).toEqual([
      "├─",
      "└─",
    ]);
    expect(
      visibleBranches(archiveSection).every((r) => r.ariaHidden === "true"),
    ).toBe(true);
    expect(updates.at(-1)).toBe("2 items shown");

    // Filter: early-roots (3)
    buttons[3].click();
    expect(archiveSection?.hidden).toBe(true);
    expect(rootsSection?.hidden).toBe(false);
    expect(visibleBranches(rootsSection).map((r) => r.branch)).toEqual([
      "├─",
      "├─",
      "└─",
    ]);
    expect(updates.at(-1)).toBe("3 items shown");

    // Filter: all (9)
    buttons[0].click();
    expect(archiveSection?.hidden).toBe(false);
    expect(rootsSection?.hidden).toBe(false);
    expect(visibleBranches(archiveSection)).toHaveLength(6);
    expect(visibleBranches(rootsSection)).toHaveLength(3);
    expect(updates.at(-1)).toBe("9 items shown");
  });
});

describe("App archive routing and navbar", () => {
  let root: HTMLDivElement;
  let app: App;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("view", "normal");
    window.scrollTo = vi.fn();
    root = document.createElement("div");
    root.id = "app";
    document.body.append(root);
    location.hash = "#/archive";
    app = new App(root);
  });

  afterEach(() => {
    app.destroy();
    root.remove();
    location.hash = "";
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("renders [1] ~/home, [2] projects, [3] archive, [4] cv.pdf and marks archive active", () => {
    app.start();

    const navLinks = Array.from(
      root.querySelectorAll<HTMLAnchorElement>("nav.navbar a:not(.nav-brand)"),
    );
    expect(navLinks.map((a) => a.getAttribute("href"))).toHaveLength(4);
    expect(navLinks.map((a) => a.textContent)).toEqual([
      "[1]~/home",
      "[2]projects",
      "[3]archive",
      "[4]cv.pdf",
    ]);
    expect(navLinks[0].getAttribute("href")).toBe("#/");
    expect(navLinks[1].getAttribute("href")).toBe("#/projects");
    expect(navLinks[2].getAttribute("href")).toBe("#/archive");
    expect(navLinks[3].getAttribute("href")).toBe("#/cv");

    expect(navLinks[0].hasAttribute("aria-current")).toBe(false);
    expect(navLinks[1].hasAttribute("aria-current")).toBe(false);
    expect(navLinks[2].getAttribute("aria-current")).toBe("page");
    expect(document.title).toBe("Archive — Denys Ilchenko");

    const statusDetail = root.querySelector(".tui-status-detail");
    expect(statusDetail?.textContent).toBe("9 items shown");

    // Live statusbar update on filter click
    const systemsBtn = root.querySelector<HTMLButtonElement>(
      '.archive-filter-chip[data-filter="systems"]',
    );
    systemsBtn?.click();
    expect(statusDetail?.textContent).toBe("2 items shown");
  });

  it("supports keyboard shortcuts 1, 2, 3, and 4", () => {
    app.start();

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "1" }));
    expect(location.hash).toBe("#/");
    window.dispatchEvent(new Event("hashchange"));
    expect(
      root
        .querySelector('nav.navbar a[href="#/"]:not(.nav-brand)')
        ?.getAttribute("aria-current"),
    ).toBe("page");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "2" }));
    expect(location.hash).toBe("#/projects");
    window.dispatchEvent(new Event("hashchange"));
    expect(
      root
        .querySelector('nav.navbar a[href="#/projects"]')
        ?.getAttribute("aria-current"),
    ).toBe("page");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "3" }));
    expect(location.hash).toBe("#/archive");
    window.dispatchEvent(new Event("hashchange"));
    expect(
      root
        .querySelector('nav.navbar a[href="#/archive"]')
        ?.getAttribute("aria-current"),
    ).toBe("page");
    expect(document.title).toBe("Archive — Denys Ilchenko");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "4" }));
    expect(location.hash).toBe("#/cv");
    window.dispatchEvent(new Event("hashchange"));
    expect(
      root
        .querySelector('nav.navbar a[href="#/cv"]')
        ?.getAttribute("aria-current"),
    ).toBe("page");
    expect(document.title).toBe("CV — Denys Ilchenko");
  });

  it("renders full markdown description, title, breadcrumbs, and GitHub header link for /archive/<slug> and /archive/early-roots/<slug>", async () => {
    app.start();

    location.hash = "#/archive/quote-craft";
    window.dispatchEvent(new Event("hashchange"));
    await vi.waitFor(() => {
      expect(root.querySelector(".markdown h1")?.textContent).toBe(
        "QuoteCraft",
      );
    });

    expect(document.title).toBe("quote-craft — Denys Ilchenko");
    expect(
      root
        .querySelector('nav.navbar a[href="#/archive"]')
        ?.getAttribute("aria-current"),
    ).toBe("page");

    const quoteCrumbs = Array.from(
      root.querySelectorAll<HTMLAnchorElement>(".breadcrumbs a"),
    );
    expect(quoteCrumbs.map((a) => a.getAttribute("href"))).toEqual([
      "#/",
      "#/archive",
    ]);
    const quoteRepoLink = root.querySelector<HTMLAnchorElement>(
      ".tui-panel-header-actions .tui-panel-repo-link",
    );
    expect(quoteRepoLink?.href).toBe("https://github.com/Denys1209/QuoteCraft");
    expect(quoteRepoLink?.textContent).toBe("[↗] GitHub");

    location.hash = "#/archive/early-roots/tropico-console";
    window.dispatchEvent(new Event("hashchange"));
    await vi.waitFor(() => {
      expect(root.querySelector(".markdown h1")?.textContent).toBe(
        "Tropico in the Console",
      );
    });

    expect(document.title).toBe("tropico-console — Denys Ilchenko");
    expect(
      root
        .querySelector('nav.navbar a[href="#/archive"]')
        ?.getAttribute("aria-current"),
    ).toBe("page");

    const rootsCrumbs = Array.from(
      root.querySelectorAll<HTMLAnchorElement>(".breadcrumbs a"),
    );
    expect(rootsCrumbs.map((a) => a.getAttribute("href"))).toEqual([
      "#/",
      "#/archive",
      "#/archive/early-roots",
    ]);
    const rootsRepoLink = root.querySelector<HTMLAnchorElement>(
      ".tui-panel-header-actions .tui-panel-repo-link",
    );
    expect(rootsRepoLink?.href).toBe(
      "https://github.com/Denys1209/Tropico-in-the-console",
    );
    expect(rootsRepoLink?.textContent).toBe("[↗] GitHub");
  });
});
