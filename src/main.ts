import "./styles/style.css";
import "./styles/uiElements/navbar.css";
import "./styles/uiElements/toggle.css";
import "./styles/uiElements/views/normalView/breadcrumbs.css";
import "./styles/uiElements/views/normalView/tui.css";
import "./styles/uiElements/views/terminalView/terminal.css";

import { marked } from "marked";
import App from "./app";

let mermaidPromise: Promise<typeof import("mermaid")["default"]> | null = null;

function getMermaid(): Promise<typeof import("mermaid")["default"]> {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then((m) => m.default);
  }
  return mermaidPromise;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const renderer = new marked.Renderer();

renderer.code = ({ text, lang }) => {
  const escaped = escapeHtml(text);
  if (lang === "mermaid") {
    return `<div class="mermaid">${escaped}</div>`;
  }
  const langClass = lang ? ` class="language-${escapeHtml(lang)}"` : "";
  return `<pre><code${langClass}>${escaped}</code></pre>`;
};

marked.use({ renderer });

export async function renderMarkdown(markdown: string): Promise<HTMLElement> {
  const el = document.createElement("div");
  el.className = "markdown";
  el.innerHTML = await marked.parse(markdown);

  // Wrap tables so wide multi-column tables scroll cleanly inside TUI panels.
  for (const table of Array.from(el.querySelectorAll("table"))) {
    const wrap = document.createElement("div");
    wrap.className = "markdown-table-wrap";
    table.before(wrap);
    wrap.append(table);
  }

  return el;
}

export async function renderMermaid(container: HTMLElement): Promise<void> {
  const nodes = container.querySelectorAll<HTMLElement>(".mermaid");
  if (nodes.length === 0) return;

  const mermaid = await getMermaid();

  mermaid.initialize({
    startOnLoad: false,
    theme: "dark",
    securityLevel: "loose",
  });

  try {
    await mermaid.run({ nodes });
  } catch (err) {
    console.error("Failed to render Mermaid diagram:", err);
  }
}

const body = document.getElementById("app");
const app = new App(body!);
app.start();
