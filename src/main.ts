import "./styles/uiElements/toggle.css";
import "./styles/style.css";
import "./styles/uiElements/views/terminalView/terminal.css";
import "./styles/uiElements/views/normalView/breadcrumbs.css";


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

// 2. Configure marked to intercept mermaid code blocks and turn them into <div class="mermaid">
const renderer = new marked.Renderer();

renderer.code = ({ text, lang }) => {
  const escaped = escapeHtml(text);
  if (lang === "mermaid") {
    // Mermaid requires the raw source text inside a container with class="mermaid"
    return `<div class="mermaid">${escaped}</div>`;
  }
  // Fallback for regular code blocks
  const langClass = lang ? ` class="language-${escapeHtml(lang)}"` : "";
  return `<pre><code${langClass}>${escaped}</code></pre>`;
};

marked.use({ renderer });


export async function renderMarkdown(markdown: string): Promise<HTMLElement> {
  const el = document.createElement("div");
  el.className = "markdown";
  el.innerHTML = await marked.parse(markdown);
  return el;
}

export async function renderMermaid(container: HTMLElement): Promise<void> {
  const nodes = container.querySelectorAll<HTMLElement>(".mermaid");
  if (nodes.length === 0) return;

  const mermaid = await getMermaid();
  const theme =
    document.body.dataset.view === "terminal" ? "dark" : "default";

  mermaid.initialize({
    startOnLoad: false,
    theme,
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

