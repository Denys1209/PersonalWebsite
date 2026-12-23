// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from "vitest";
import App from "../src/app";
import type { TerminalContext } from "../src/commands/command";
import CvCommand from "../src/commands/cvCommand";
import OpenCommand from "../src/commands/openCommand";
import { CV_VARIANTS, PDF_VIEWER_FRAGMENT } from "../src/data/cv";
import { VirtualFS } from "../src/virtualFS";

describe("Dual CV Switcher (/cv)", () => {
  let app: App | null = null;
  let root: HTMLDivElement | null = null;

  afterEach(() => {
    app?.destroy();
    app = null;
    root?.remove();
    root = null;
    location.hash = "";
    localStorage.clear();
  });

  function mountApp(initialHash = "#/cv") {
    localStorage.setItem("view", "normal");
    location.hash = initialHash;
    root = document.createElement("div");
    document.body.append(root);
    app = new App(root);
    app.start();
    return { app, root };
  }

  it("defaults to 1-page Tech CV on #/cv and highlights [4] cv.pdf in navbar", () => {
    const { root } = mountApp("#/cv");

    expect(document.title).toBe("CV — Denys Ilchenko");

    const navCv = root.querySelector<HTMLAnchorElement>(
      'nav.navbar a[href="#/cv"]',
    );
    expect(navCv).not.toBeNull();
    expect(navCv?.getAttribute("aria-current")).toBe("page");

    const techBtn = root.querySelector<HTMLButtonElement>(
      'button[data-cv-variant="tech"]',
    );
    const extBtn = root.querySelector<HTMLButtonElement>(
      'button[data-cv-variant="extended"]',
    );
    expect(techBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(extBtn?.getAttribute("aria-pressed")).toBe("false");

    const download = root.querySelector<HTMLAnchorElement>(
      'a[data-cv-action="download"]',
    );
    const openTab = root.querySelector<HTMLAnchorElement>(
      'a[data-cv-action="open"]',
    );
    const frame = root.querySelector<HTMLIFrameElement>("iframe.cv-frame");

    expect(download?.download).toBe("cv.pdf");
    expect(download?.getAttribute("href")).toBe(CV_VARIANTS.tech.url);
    expect(download?.getAttribute("href")).not.toContain("#navpanes=0");
    expect(openTab?.getAttribute("href")).toBe(CV_VARIANTS.tech.url);
    expect(openTab?.getAttribute("href")).not.toContain("#navpanes=0");
    expect(openTab?.target).toBe("_blank");
    expect(openTab?.rel).toContain("noopener");
    expect(frame?.title).toContain("1-Page Tech CV");
    expect(frame?.getAttribute("src")).toBe(
      `${CV_VARIANTS.tech.url}${PDF_VIEWER_FRAGMENT}`,
    );

    // Mobile preview card renders Tech CV metadata & clean links
    expect(root.querySelector("[data-cv-mobile-filename]")?.textContent).toBe(
      "cv.pdf",
    );
    expect(root.querySelector("[data-cv-mobile-pages]")?.textContent).toBe(
      CV_VARIANTS.tech.pages,
    );
    expect(root.querySelector("[data-cv-mobile-format]")?.textContent).toBe(
      CV_VARIANTS.tech.format,
    );
    expect(root.querySelector("[data-cv-mobile-audience]")?.textContent).toBe(
      CV_VARIANTS.tech.audience,
    );
    expect(
      root.querySelectorAll("[data-cv-mobile-highlights] li"),
    ).toHaveLength(CV_VARIANTS.tech.highlights.length);

    const mobileDownload = root.querySelector<HTMLAnchorElement>(
      'a[data-cv-mobile-action="download"]',
    );
    const mobileOpen = root.querySelector<HTMLAnchorElement>(
      'a[data-cv-mobile-action="open"]',
    );
    expect(mobileDownload?.download).toBe("cv.pdf");
    expect(mobileDownload?.getAttribute("href")).toBe(CV_VARIANTS.tech.url);
    expect(mobileOpen?.getAttribute("href")).toBe(CV_VARIANTS.tech.url);
    expect(mobileOpen?.target).toBe("_blank");
    expect(mobileOpen?.rel).toContain("noopener");
  });

  it("switches to 2-page Extended CV and updates iframe, links, mobile card, and hash", () => {
    const { root } = mountApp("#/cv");

    const extBtn = root.querySelector<HTMLButtonElement>(
      'button[data-cv-variant="extended"]',
    );
    expect(extBtn).not.toBeNull();
    extBtn?.click();

    const techBtn = root.querySelector<HTMLButtonElement>(
      'button[data-cv-variant="tech"]',
    );
    expect(techBtn?.getAttribute("aria-pressed")).toBe("false");
    expect(extBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(location.hash).toBe("#/cv?v=extended");

    const download = root.querySelector<HTMLAnchorElement>(
      'a[data-cv-action="download"]',
    );
    const openTab = root.querySelector<HTMLAnchorElement>(
      'a[data-cv-action="open"]',
    );
    const frame = root.querySelector<HTMLIFrameElement>("iframe.cv-frame");
    expect(download?.download).toBe("cv-extended.pdf");
    expect(download?.getAttribute("href")).toBe(CV_VARIANTS.extended.url);
    expect(openTab?.getAttribute("href")).toBe(CV_VARIANTS.extended.url);
    expect(frame?.title).toContain("2-Page Extended CV");
    expect(frame?.getAttribute("src")).toBe(
      `${CV_VARIANTS.extended.url}${PDF_VIEWER_FRAGMENT}`,
    );

    // Mobile preview card updates dynamically
    expect(root.querySelector("[data-cv-mobile-title]")?.textContent).toBe(
      CV_VARIANTS.extended.shortLabel,
    );
    expect(root.querySelector("[data-cv-mobile-filename]")?.textContent).toBe(
      "cv-extended.pdf",
    );
    expect(root.querySelector("[data-cv-mobile-pages]")?.textContent).toBe(
      CV_VARIANTS.extended.pages,
    );
    expect(root.querySelector("[data-cv-mobile-format]")?.textContent).toBe(
      CV_VARIANTS.extended.format,
    );
    expect(root.querySelector("[data-cv-mobile-audience]")?.textContent).toBe(
      CV_VARIANTS.extended.audience,
    );
    expect(
      root.querySelector("[data-cv-mobile-highlights]")?.textContent,
    ).toContain("Expanded project breakdowns");

    const mobileDownload = root.querySelector<HTMLAnchorElement>(
      'a[data-cv-mobile-action="download"]',
    );
    const mobileOpen = root.querySelector<HTMLAnchorElement>(
      'a[data-cv-mobile-action="open"]',
    );
    expect(mobileDownload?.download).toBe("cv-extended.pdf");
    expect(mobileDownload?.getAttribute("href")).toBe(CV_VARIANTS.extended.url);
    expect(mobileOpen?.getAttribute("href")).toBe(CV_VARIANTS.extended.url);

    // Toggle back to Tech CV
    techBtn?.click();
    expect(location.hash).toBe("#/cv");
    expect(root.querySelector("[data-cv-mobile-filename]")?.textContent).toBe(
      "cv.pdf",
    );
    expect(frame?.getAttribute("src")).toBe(
      `${CV_VARIANTS.tech.url}${PDF_VIEWER_FRAGMENT}`,
    );
  });

  it("deep-links directly to 2-page Extended CV via #/cv?v=extended", () => {
    const { root } = mountApp("#/cv?v=extended");

    const extBtn = root.querySelector<HTMLButtonElement>(
      'button[data-cv-variant="extended"]',
    );
    const download = root.querySelector<HTMLAnchorElement>(
      'a[data-cv-action="download"]',
    );
    expect(extBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(download?.download).toBe("cv-extended.pdf");
  });

  it("supports cv --extended and open cv.pdf / open cv-extended.pdf in Terminal View", () => {
    const fs = new VirtualFS();
    const opened: string[] = [];
    const messages: HTMLElement[] = [];
    const errors: string[] = [];
    const announcements: string[] = [];

    const ctx: TerminalContext = {
      fileSystem: fs,
      cwd: "/",
      leaveError: (t) => errors.push(t),
      print: () => {},
      leaveMessageInTerminal: (n) => messages.push(n),
      clearAllText: () => {},
      exitToNormalView: () => {},
      openRoute: (r) => opened.push(r),
      runCommand: async () => {},
      announce: (m) => announcements.push(m),
    };

    const cvCmd = new CvCommand(ctx);
    cvCmd.execute(["--extended"]);
    expect(errors).toEqual([]);
    expect(messages).toHaveLength(1);
    const dl = messages[0].querySelector<HTMLAnchorElement>("a[download]");
    expect(dl?.download).toBe("cv-extended.pdf");
    expect(announcements.at(-1)).toBe("Downloading cv-extended.pdf");

    const openCmd = new OpenCommand(ctx);
    openCmd.execute(["cv.pdf"]);
    openCmd.execute(["cv-extended.pdf"]);
    expect(opened).toEqual(["#/cv", "#/cv?v=extended"]);

    openCmd.execute(["nonexistent.pdf"]);
    expect(errors).toEqual([
      "open: nonexistent.pdf: No such file or directory",
    ]);
  });
});
