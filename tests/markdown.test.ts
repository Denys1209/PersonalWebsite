// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { destroyLightbox, wireZoomableMermaid } from "../src/lib/lightbox";
import { renderMarkdown, sanitizeHtml } from "../src/lib/markdown";

describe("renderMarkdown() XSS sanitization", () => {
  it("strips dangerous elements (<script>, <style>, <svg>, <math>, <iframe>, <base>, <meta>, nested <template>)", async () => {
    const malicious = [
      "<p>Safe intro</p>",
      "<script>window.__xss = 1;</script>",
      "<style>body { display: none; }</style>",
      '<svg onload="alert(1)"><circle r="10" /></svg>',
      "<math><mtext><script>alert(2)</script></mtext></math>",
      '<iframe src="https://evil.example/embed"></iframe>',
      '<base href="https://evil.example/" />',
      '<meta http-equiv="refresh" content="0;url=https://evil.example" />',
      "<template><script>alert(3)</script><p>Hidden</p></template>",
      "<div><template><img src=x onerror=alert(4)></template><span>Safe tail</span></div>",
    ].join("\n");

    const el = await renderMarkdown(malicious);

    for (const tag of [
      "script",
      "style",
      "svg",
      "math",
      "iframe",
      "base",
      "meta",
      "template",
    ]) {
      expect(el.querySelector(tag)).toBeNull();
    }

    expect(el.textContent).toContain("Safe intro");
    expect(el.textContent).toContain("Safe tail");
    expect(el.innerHTML).not.toContain("window.__xss");
    expect(el.innerHTML).not.toContain("alert(");
  });

  it("strips on* event handlers, style, srcset, and srcdoc attributes", async () => {
    const html = [
      '<p onclick="alert(1)" onmouseover="alert(2)" style="color:red">Click me</p>',
      '<img src="projects/demo.webp" alt="Demo" onerror="alert(3)" onload="alert(4)" srcset="https://evil.example/a.png 2x" style="width:100%" />',
      '<a href="https://example.com" onclick="alert(5)" srcdoc="<script>alert(6)</script>" style="font-size:99px">Link</a>',
    ].join("\n");

    const el = await renderMarkdown(html);

    const p = el.querySelector("p");
    expect(p).not.toBeNull();
    expect(p?.hasAttribute("onclick")).toBe(false);
    expect(p?.hasAttribute("onmouseover")).toBe(false);
    expect(p?.hasAttribute("style")).toBe(false);

    const img = el.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.hasAttribute("onerror")).toBe(false);
    expect(img?.hasAttribute("onload")).toBe(false);
    expect(img?.hasAttribute("srcset")).toBe(false);
    expect(img?.hasAttribute("style")).toBe(false);

    const link = el.querySelector("a");
    expect(link).not.toBeNull();
    expect(link?.hasAttribute("onclick")).toBe(false);
    expect(link?.hasAttribute("srcdoc")).toBe(false);
    expect(link?.hasAttribute("style")).toBe(false);
    expect(link?.getAttribute("href")).toBe("https://example.com");
  });

  it("strips unsafe URL schemes (javascript:, vbscript:, data:text/html, //evil.com) in href and src", async () => {
    const html = [
      '<a id="a1" href="javascript:alert(1)">JS</a>',
      '<a id="a2" href="  JaVa\tScRiPt:alert(2)">Obfuscated JS</a>',
      '<a id="a3" href="vbscript:msgbox(1)">VBS</a>',
      '<a id="a4" href="data:text/html,<script>alert(3)</script>">Data Link</a>',
      '<a id="a5" href="//evil.com/phish">Protocol-relative Link</a>',
      '<img src="javascript:alert(4)" alt="Bad JS img" />',
      '<img src="vbscript:msgbox(2)" alt="Bad VBS img" />',
      '<img src="data:text/html,<svg/onload=alert(5)>" alt="Bad data img" />',
      '<img src="//evil.com/tracker.png" alt="Bad protocol-relative img" />',
    ].join("\n");

    const el = await renderMarkdown(html);

    const links = Array.from(el.querySelectorAll("a"));
    expect(links).toHaveLength(5);
    for (const link of links) {
      expect(link.hasAttribute("href")).toBe(false);
    }

    const imgs = Array.from(el.querySelectorAll("img"));
    expect(imgs).toHaveLength(4);
    for (const img of imgs) {
      expect(img.hasAttribute("src")).toBe(false);
    }
  });

  it("preserves safe URLs (https:, mailto:, #/projects/ai-chat, relative projects/foo.webp)", async () => {
    const md = [
      "[Docs](https://example.com/docs)",
      "[Email](mailto:dev@example.com)",
      "[Project](#/projects/ai-chat)",
      "![Screenshot](projects/foo.webp)",
    ].join("\n\n");

    const el = await renderMarkdown(md);

    const hrefs = Array.from(el.querySelectorAll("a")).map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs).toEqual([
      "https://example.com/docs",
      "mailto:dev@example.com",
      "#/projects/ai-chat",
    ]);

    const img = el.querySelector("img");
    expect(img?.getAttribute("src")).toBe("projects/foo.webp");
  });

  it("sets target='_blank' and rel='noopener noreferrer' on external http(s) links only", async () => {
    const md = [
      "[HTTPS](https://github.com/Denys1209)",
      "[HTTP](http://example.com/docs)",
      "[Internal Hash](#/projects/ai-chat)",
      "[Relative](./notes.md)",
      "[Root Relative](/archive)",
      "[Email](mailto:dev@example.com)",
    ].join("\n\n");

    const el = await renderMarkdown(md);
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>("a"));
    expect(links).toHaveLength(6);

    for (const externalLink of [links[0], links[1]]) {
      expect(externalLink.getAttribute("target")).toBe("_blank");
      expect(externalLink.getAttribute("rel")).toBe("noopener noreferrer");
    }

    for (const nonExternalLink of links.slice(2)) {
      expect(nonExternalLink.hasAttribute("target")).toBe(false);
      expect(nonExternalLink.hasAttribute("rel")).toBe(false);
    }
  });

  it("strips HTML comments via sanitizeHtml()", () => {
    const frag = sanitizeHtml("<!-- secret comment --><p>Visible</p>");
    const container = document.createElement("div");
    container.append(frag);
    expect(container.innerHTML).toBe("<p>Visible</p>");
  });
});

describe("renderMarkdown() rendering features", () => {
  afterEach(() => {
    destroyLightbox();
    vi.restoreAllMocks();
  });

  it("wraps rendered data <table> elements in a keyboard-scrollable .markdown-table-wrap region", async () => {
    const md = [
      "## API overview",
      "",
      "| Name | Role |",
      "| ---- | ---- |",
      "| Alice | Dev |",
      "| Bob | Ops |",
    ].join("\n");

    const el = await renderMarkdown(md);

    const wrap = el.querySelector<HTMLElement>(".markdown-table-wrap");
    expect(wrap).not.toBeNull();
    expect(wrap?.classList.contains("markdown-table-wrap--gallery")).toBe(
      false,
    );
    expect(wrap?.tabIndex).toBe(0);
    expect(wrap?.getAttribute("role")).toBe("region");
    expect(wrap?.getAttribute("aria-label")).toBe("API overview table");
    expect(wrap?.querySelector("table")).not.toBeNull();
    expect(wrap?.querySelectorAll("tbody tr")).toHaveLength(2);
  });

  it("detects 2-column screenshot tables as .markdown-table-wrap--gallery and .markdown-image-table", async () => {
    const md = [
      "| Shot A | Shot B |",
      "| :---: | :---: |",
      "| ![Shot A](projects/demo/a.webp) | ![Shot B](projects/demo/b.webp) |",
      "| _Caption A_ | _Caption B_ |",
    ].join("\n");

    const el = await renderMarkdown(md);

    const wrap = el.querySelector<HTMLElement>(".markdown-table-wrap");
    expect(wrap).not.toBeNull();
    expect(wrap?.classList.contains("markdown-table-wrap--gallery")).toBe(true);
    expect(wrap?.hasAttribute("tabindex")).toBe(false);

    const table = wrap?.querySelector("table");
    expect(table?.classList.contains("markdown-image-table")).toBe(true);
    expect(table?.querySelectorAll("button.tui-zoom-btn")).toHaveLength(2);
  });

  it("does not treat a data table containing badge images as a screenshot gallery table", async () => {
    const md = [
      "| Service | Status |",
      "| --- | --- |",
      "| API | ![CI](https://img.shields.io/badge/ci-passing-green) |",
      "| Web | ![Build](https://img.shields.io/badge/build-ok-blue) |",
    ].join("\n");

    const el = await renderMarkdown(md);

    const wrap = el.querySelector<HTMLElement>(".markdown-table-wrap");
    expect(wrap?.classList.contains("markdown-table-wrap--gallery")).toBe(
      false,
    );
    expect(wrap?.querySelector("table.markdown-image-table")).toBeNull();
  });

  it("splits <br>-separated callout blockquote lines into separate .callout-line paragraphs", async () => {
    const md = [
      "> **Overview:** Local LLM chat app.<br>",
      "> **Role:** Full-Stack Engineer.<br>",
      "> **Stack:** C#, Python, Next.js.",
    ].join("\n");

    const el = await renderMarkdown(md);
    const lines = Array.from(
      el.querySelectorAll("blockquote > p.callout-line"),
    );
    expect(lines).toHaveLength(3);
    expect(lines[0].textContent).toContain("Overview:");
    expect(lines[1].textContent).toContain("Role:");
    expect(lines[2].textContent).toContain("Stack:");
  });

  it("wires rendered Mermaid SVGs with an accessible zoom button that opens the SVG lightbox", () => {
    const section = document.createElement("div");
    section.className = "markdown";
    const heading = document.createElement("h2");
    heading.textContent = "Architecture";
    const mermaidEl = document.createElement("div");
    mermaidEl.className = "mermaid";

    const svgNs = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNs, "svg");
    svg.id = "mermaid-1";
    svg.setAttribute("viewBox", "0 0 900 220");
    const styleEl = document.createElementNS(svgNs, "style");
    styleEl.textContent = "#mermaid-1 .node { fill: #fff; }";
    const rect = document.createElementNS(svgNs, "rect");
    rect.setAttribute("width", "100");
    rect.setAttribute("height", "50");
    svg.append(styleEl, rect);
    mermaidEl.append(svg);
    section.append(heading, mermaidEl);
    document.body.append(section);

    wireZoomableMermaid(mermaidEl);

    const btn = section.querySelector<HTMLButtonElement>(
      "button.tui-mermaid-zoom-btn",
    );
    expect(btn).not.toBeNull();
    expect(btn?.getAttribute("aria-haspopup")).toBe("dialog");
    expect(btn?.getAttribute("aria-label")).toBe("Zoom Architecture diagram");

    btn?.click();

    const dialog = document.querySelector<HTMLDialogElement>(
      "dialog.tui-lightbox",
    );
    expect(dialog).not.toBeNull();
    expect(dialog?.open).toBe(true);
    expect(dialog?.querySelector(".tui-lightbox-caption")?.textContent).toBe(
      "Architecture diagram",
    );
    const clonedSvg = dialog?.querySelector<SVGSVGElement>(
      ".tui-lightbox-svg-wrap svg",
    );
    expect(clonedSvg).not.toBeNull();
    expect(clonedSvg?.id).toBe("lightbox-mermaid-1");
    expect(clonedSvg?.querySelector("style")?.textContent).toContain(
      "#lightbox-mermaid-1 .node",
    );

    section.remove();
  });

  it("adds loading='lazy', decoding='async', and wraps non-badge <img> in button.tui-zoom-btn", async () => {
    const md = "![Architecture diagram](projects/ai-chat/arch.webp)";
    const el = await renderMarkdown(md);

    const btn = el.querySelector<HTMLButtonElement>("button.tui-zoom-btn");
    expect(btn).not.toBeNull();
    expect(btn?.type).toBe("button");
    expect(btn?.getAttribute("aria-haspopup")).toBe("dialog");
    expect(btn?.getAttribute("aria-label")).toBe("Architecture diagram");

    const img = btn?.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.loading).toBe("lazy");
    expect(img?.decoding).toBe("async");
    expect(img?.classList.contains("tui-zoomable")).toBe(true);
  });

  it("keeps badge images (shields.io) un-wrapped without button.tui-zoom-btn", async () => {
    const md = [
      "![Build Status](https://img.shields.io/badge/build-passing-brightgreen)",
      "[![License](https://img.shields.io/badge/license-MIT-blue)](https://example.com)",
    ].join("\n\n");

    const el = await renderMarkdown(md);

    const imgs = Array.from(el.querySelectorAll("img"));
    expect(imgs).toHaveLength(2);
    for (const img of imgs) {
      expect(img.loading).toBe("lazy");
      expect(img.decoding).toBe("async");
      expect(img.closest("button.tui-zoom-btn")).toBeNull();
    }
    expect(el.querySelector("button.tui-zoom-btn")).toBeNull();
  });

  it("renders fenced code blocks with .code-block-header, .code-copy-btn ([copy]), and [role='status']", async () => {
    const md = "```ts\nconst answer = 42;\n```";
    const el = await renderMarkdown(md);

    const block = el.querySelector<HTMLElement>(".code-block");
    expect(block).not.toBeNull();
    expect(block?.dataset.lang).toBe("ts");

    const header = block?.querySelector<HTMLElement>(".code-block-header");
    expect(header).not.toBeNull();
    expect(header?.querySelector(".code-block-lang")?.textContent).toBe("ts");

    const copyBtn = header?.querySelector<HTMLButtonElement>(".code-copy-btn");
    expect(copyBtn).not.toBeNull();
    expect(copyBtn?.type).toBe("button");
    expect(copyBtn?.textContent).toBe("[copy]");
    expect(copyBtn?.getAttribute("aria-label")).toBe("Copy ts code");

    const statusEl = header?.querySelector<HTMLElement>('[role="status"]');
    expect(statusEl).not.toBeNull();
    expect(statusEl?.textContent).toBe("");

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    copyBtn?.click();
    await vi.waitFor(() => {
      expect(copyBtn?.textContent).toBe("[copied ✓]");
    });
    expect(writeText).toHaveBeenCalledWith("const answer = 42;");
    expect(copyBtn?.dataset.state).toBe("copied");
    expect(statusEl?.textContent?.trim()).toBe("Copied");
  });
});
