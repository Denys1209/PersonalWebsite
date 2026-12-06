import "./styles/style.css";
import "./styles/uiElements/navbar.css";
import "./styles/uiElements/toggle.css";
import "./styles/uiElements/views/normalView/breadcrumbs.css";
import "./styles/uiElements/views/normalView/tui.css";
import "./styles/uiElements/views/terminalView/terminal.css";

import { marked } from "marked";
import App from "./app";

let mermaidPromise: Promise<typeof import("mermaid")["default"]> | null = null;

const MERMAID_CONFIG = {
  startOnLoad: false,
  theme: "base" as const,
  securityLevel: "loose" as const,
  flowchart: {
    useMaxWidth: false,
  },
  themeVariables: {
    darkMode: true,
    background: "#0d1117",
    primaryColor: "#161b22",
    primaryTextColor: "#e6edf3",
    primaryBorderColor: "#3fb950",
    secondaryColor: "#12171f",
    secondaryBorderColor: "#58a6ff",
    tertiaryColor: "#1c222d",
    lineColor: "#8b949e",
    clusterBkg: "#12171f",
    clusterBorder: "#30363d",
    edgeLabelBackground: "#0d1117",
    fontFamily: '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace',
  },
};

function getMermaid(): Promise<typeof import("mermaid")["default"]> {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then((m) => {
      m.default.initialize(MERMAID_CONFIG);
      return m.default;
    });
  }
  return mermaidPromise;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function legacyCopyText(text: string): boolean {
  const previousFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText =
    "position:fixed;inset-block-start:0;inset-inline-start:0;opacity:0;pointer-events:none;";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return legacyCopyText(text);
    }
  }
  return legacyCopyText(text);
}

const copyTimers = new WeakMap<HTMLButtonElement, number>();
let lastCopyAnnouncement = "";

const renderer = new marked.Renderer();

renderer.code = ({ text, lang }) => {
  const escaped = escapeHtml(text);
  if (lang === "mermaid") {
    return `<div class="mermaid">${escaped}</div>`;
  }
  const rawLang = lang?.trim().split(/\s+/)[0] ?? "";
  const langLabel = rawLang ? escapeHtml(rawLang.toLowerCase()) : "text";
  const langClass = rawLang ? ` class="language-${escapeHtml(rawLang)}"` : "";
  return (
    `<div class="code-block">` +
    `<div class="code-block-header">` +
    `<span class="code-block-lang">${langLabel}</span>` +
    `<button type="button" class="code-copy-btn" aria-label="Copy ${langLabel} code">[copy]</button>` +
    `<span class="sr-only" role="status"></span>` +
    `</div>` +
    `<pre><code${langClass}>${escaped}</code></pre>` +
    `</div>`
  );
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

  // Wire TUI code block [copy] buttons with clipboard + fallback feedback.
  for (const block of Array.from(el.querySelectorAll<HTMLElement>(".code-block"))) {
    const btn = block.querySelector<HTMLButtonElement>(".code-copy-btn");
    const codeEl = block.querySelector<HTMLElement>("pre code");
    const statusEl = block.querySelector<HTMLElement>('[role="status"]');
    if (!btn || !codeEl) continue;

    btn.addEventListener("click", async () => {
      const code = codeEl.textContent ?? "";
      const ok = await copyTextToClipboard(code);

      const pending = copyTimers.get(btn);
      if (pending !== undefined) {
        window.clearTimeout(pending);
      }

      btn.textContent = ok ? "[copied ✓]" : "[failed]";
      btn.dataset.state = ok ? "copied" : "failed";

      if (statusEl) {
        let message = ok ? "Copied" : "Copy failed";
        if (message === lastCopyAnnouncement) message += "\u00A0";
        lastCopyAnnouncement = message;
        statusEl.textContent = message;
      }

      const timer = window.setTimeout(() => {
        btn.textContent = "[copy]";
        delete btn.dataset.state;
        if (statusEl) statusEl.textContent = "";
        copyTimers.delete(btn);
      }, 1800);
      copyTimers.set(btn, timer);
    });
  }

  return el;
}

export async function renderMermaid(container: HTMLElement): Promise<void> {
  if (!container.isConnected) return;
  const nodes = container.querySelectorAll<HTMLElement>(".mermaid");
  if (nodes.length === 0) return;

  const mermaid = await getMermaid();
  if (!container.isConnected) return;

  try {
    await mermaid.run({ nodes });
  } catch (err) {
    console.error("Failed to render Mermaid diagram:", err);
  }
}

const body = document.getElementById("app");
const app = new App(body!);
app.start();
