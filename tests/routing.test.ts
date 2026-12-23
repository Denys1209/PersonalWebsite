// @vitest-environment happy-dom

import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../src/app";

describe("App routing, terminal transitions, and keyboard guards", () => {
  let app: App | null = null;
  let root: HTMLDivElement | null = null;

  afterEach(() => {
    app?.destroy();
    app = null;
    root?.remove();
    root = null;
    location.hash = "";
    localStorage.clear();
    document.body.removeAttribute("data-view");
    vi.restoreAllMocks();
  });

  function mockMobileMatchMedia() {
    vi.spyOn(window, "matchMedia").mockImplementation(
      () =>
        ({
          matches: false,
          media: "(min-width: 640px)",
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
  }

  function mountApp(
    initialHash = "#/",
    initialView: "normal" | "terminal" = "normal",
  ) {
    mockMobileMatchMedia();
    window.scrollTo = vi.fn();
    localStorage.setItem("view", initialView);
    location.hash = initialHash;
    root = document.createElement("div");
    document.body.append(root);
    app = new App(root);
    app.start();
    return { app, root };
  }

  it("exits Terminal View cleanly when clicking navbar route links or brandLink (including when already on #/)", async () => {
    const { app, root } = mountApp("#/", "terminal");
    expect(document.body.dataset.view).toBe("terminal");

    // Clicking [1] ~/home while already on #/ still exits terminal to normal Home
    const homeLink = root.querySelector<HTMLAnchorElement>(
      'nav.navbar a[href="#/"]:not(.nav-brand)',
    );
    expect(homeLink).not.toBeNull();
    homeLink?.click();
    expect(document.body.dataset.view).toBe("normal");
    expect(app.path).toBe("/");
    expect(homeLink?.getAttribute("aria-current")).toBe("page");

    // Re-enter terminal and click brandLink (guest@denys) while on #/
    app.setMode("terminal");
    expect(document.body.dataset.view).toBe("terminal");
    const brandLink = root.querySelector<HTMLAnchorElement>(
      "nav.navbar a.nav-brand",
    );
    expect(brandLink).not.toBeNull();
    brandLink?.click();
    expect(document.body.dataset.view).toBe("normal");
    expect(app.path).toBe("/");

    // Re-enter terminal and click [2] projects
    app.setMode("terminal");
    const projectsLink = root.querySelector<HTMLAnchorElement>(
      'nav.navbar a[href="#/projects"]',
    );
    projectsLink?.click();
    expect(document.body.dataset.view).toBe("normal");
    expect(location.hash).toBe("#/projects");
    expect(app.path).toBe("/projects");
    expect(projectsLink?.getAttribute("aria-current")).toBe("page");

    // Re-enter terminal and click [3] archive
    app.setMode("terminal");
    const archiveLink = root.querySelector<HTMLAnchorElement>(
      'nav.navbar a[href="#/archive"]',
    );
    archiveLink?.click();
    expect(document.body.dataset.view).toBe("normal");
    expect(location.hash).toBe("#/archive");
    expect(app.path).toBe("/archive");
    expect(archiveLink?.getAttribute("aria-current")).toBe("page");

    // Re-enter terminal and click [4] cv.pdf
    app.setMode("terminal");
    const cvLink = root.querySelector<HTMLAnchorElement>(
      'nav.navbar a[href="#/cv"]',
    );
    cvLink?.click();
    expect(document.body.dataset.view).toBe("normal");
    expect(location.hash).toBe("#/cv");
    expect(app.path).toBe("/cv");
    expect(cvLink?.getAttribute("aria-current")).toBe("page");
    expect(root.querySelector(".cv-viewer-shell")).not.toBeNull();
  });

  it("exits Terminal View into /cv cleanly when clicking [→] open #/cv and [→] open #/cv?v=extended", async () => {
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const { app, root } = mountApp("#/", "terminal");

    const input = root.querySelector<HTMLInputElement>("input.terminal-input");
    expect(input).not.toBeNull();
    if (!input) return;

    // Run `cv` via Enter in terminal
    input.value = "cv";
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );

    await vi.waitFor(() => {
      expect(
        root.querySelector<HTMLAnchorElement>(
          'a[data-terminal-open-route="#/cv"]',
        ),
      ).not.toBeNull();
    });

    const viewerLink = root.querySelector<HTMLAnchorElement>(
      'a[data-terminal-open-route="#/cv"]',
    );
    expect(viewerLink?.textContent).toContain("open #/cv");

    // Restore prototype click so clicking viewerLink dispatches a real MouseEvent
    vi.restoreAllMocks();
    mockMobileMatchMedia();
    window.scrollTo = vi.fn();

    viewerLink?.click();

    expect(document.body.dataset.view).toBe("normal");
    expect(app.path).toBe("/cv");
    expect(location.hash).toBe("#/cv");
    expect(
      root
        .querySelector<HTMLButtonElement>('button[data-cv-variant="tech"]')
        ?.getAttribute("aria-pressed"),
    ).toBe("true");

    // Re-enter terminal, run `cv --extended`, and click [→] open #/cv?v=extended
    app.setMode("terminal");
    const input2 = root.querySelector<HTMLInputElement>("input.terminal-input");
    expect(input2).not.toBeNull();
    if (!input2) return;

    const dlSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    input2.value = "cv --extended";
    input2.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );

    await vi.waitFor(() => {
      expect(
        root.querySelector<HTMLAnchorElement>(
          'a[data-terminal-open-route="#/cv?v=extended"]',
        ),
      ).not.toBeNull();
    });

    dlSpy.mockRestore();
    const extViewerLink = root.querySelector<HTMLAnchorElement>(
      'a[data-terminal-open-route="#/cv?v=extended"]',
    );
    extViewerLink?.click();

    expect(document.body.dataset.view).toBe("normal");
    expect(app.path).toBe("/cv");
    expect(location.hash).toBe("#/cv?v=extended");
    expect(
      root
        .querySelector<HTMLButtonElement>('button[data-cv-variant="extended"]')
        ?.getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("redirects virtual file hashes (#/cv.pdf, #/cv-extended.pdf, #/README.md, #/read.md) cleanly in Normal View", async () => {
    const { app, root } = mountApp("#/cv.pdf", "normal");

    expect(app.path).toBe("/cv");
    expect(location.hash).toBe("#/cv");
    expect(root.querySelector(".cv-viewer-shell")).not.toBeNull();
    expect(
      root
        .querySelector<HTMLButtonElement>('button[data-cv-variant="tech"]')
        ?.getAttribute("aria-pressed"),
    ).toBe("true");

    // Navigate to #/cv-extended.pdf via hashchange
    location.hash = "#/cv-extended.pdf";
    window.dispatchEvent(new HashChangeEvent("hashchange"));

    expect(app.path).toBe("/cv");
    expect(location.hash).toBe("#/cv?v=extended");
    expect(
      root
        .querySelector<HTMLButtonElement>('button[data-cv-variant="extended"]')
        ?.getAttribute("aria-pressed"),
    ).toBe("true");

    // Navigate to #/README.md -> Home view
    location.hash = "#/README.md";
    window.dispatchEvent(new HashChangeEvent("hashchange"));

    expect(app.path).toBe("/");
    expect(location.hash).toBe("#/");
    await vi.waitFor(() => {
      expect(root.querySelector(".tui-hero")).not.toBeNull();
    });

    // Navigate to #/read.md -> Home view
    location.hash = "#/projects";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    location.hash = "#/read.md";
    window.dispatchEvent(new HashChangeEvent("hashchange"));

    expect(app.path).toBe("/");
    expect(location.hash).toBe("#/");
    await vi.waitFor(() => {
      expect(root.querySelector(".tui-hero")).not.toBeNull();
    });
  });

  it("ignores global 1-4 shortcuts in Terminal View even when input is unfocused, while keeping backtick active", () => {
    const { app, root } = mountApp("#/", "terminal");
    const input = root.querySelector<HTMLInputElement>("input.terminal-input");
    input?.blur();
    expect(document.activeElement).not.toBe(input);

    for (const key of ["1", "2", "3", "4"]) {
      window.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true }),
      );
      expect(document.body.dataset.view).toBe("terminal");
      expect(app.path).toBe("/");
      expect(location.hash).toBe("#/");
    }

    // Backtick still toggles back to normal mode
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "`", bubbles: true }),
    );
    expect(document.body.dataset.view).toBe("normal");
  });
});
