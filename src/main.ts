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

const KEYWORD_PATTERN =
  "(?<![-\\w.])(?:const|let|var|fn|func|function|def|defn|class|struct|enum|impl|trait|pub|public|private|protected|static|readonly|async|await|return|if|else|elif|match|switch|case|for|while|loop|in|of|break|continue|import|from|export|default|using|namespace|new|try|catch|finally|throw|true|false|null|None|True|False|self|this|mut|ref|type|interface|extends|implements|lambda|cond|define|progn|setq|defun|let\\*)(?![-\\w])";

const CMD_PATTERN =
  "(?<![-\\w.])(?:cd|git|pip|python|python3|npm|npx|yarn|pnpm|cargo|rustc|dotnet|docker|flutter|mkdir|rm|cp|mv|ls|cat|echo|curl|sudo|uv)(?![-\\w])";

const SHELL_KEYWORD_PATTERN =
  "(?<![-\\w.])(?:if|then|else|elif|fi|for|while|do|done|case|esac|export|return|true|false)(?![-\\w])";

const LISP_LANGS = new Set(["lisp", "scheme", "clojure", "elisp", "racket"]);
const SHELL_LANGS = new Set(["bash", "sh", "shell", "zsh", "console", "powershell", "pwsh", "cmd"]);
const JSON_LANGS = new Set(["json", "jsonc"]);
const PLAIN_LANGS = new Set(["text", "plaintext", "txt", "ascii"]);

const CODE_TOKEN_RE = new RegExp(
  [
    "(\\/\\*[\\s\\S]*?\\*\\/|(?<![:/])\\/\\/[^\\n]*|(?:^|(?<=[\\s(\\[{]))#[^\\n]*)",
    "(&quot;(?:\\\\.|(?!&quot;)[^\\\\\\n])*&quot;|'(?:\\\\.|[^'\\\\\\n])*')",
    `(${CMD_PATTERN})`,
    `(${KEYWORD_PATTERN})`,
    "((?<![-\\w.])(?:0x[0-9a-fA-F]+|\\d+(?:\\.\\d+)?)(?![-\\w]))",
  ].join("|"),
  "gm",
);

const SHELL_TOKEN_RE = new RegExp(
  [
    "((?:^|(?<=[\\s(\\[{]))#[^\\n]*)",
    "(&quot;(?:\\\\.|(?!&quot;)[^\\\\\\n])*&quot;|'(?:\\\\.|[^'\\\\\\n])*')",
    `(${CMD_PATTERN})`,
    `(${SHELL_KEYWORD_PATTERN})`,
    "((?<![-\\w.])(?:0x[0-9a-fA-F]+|\\d+(?:\\.\\d+)?)(?![-\\w]))",
  ].join("|"),
  "gm",
);

const JSON_TOKEN_RE = new RegExp(
  [
    "(\\/\\*[\\s\\S]*?\\*\\/|(?<![:/])\\/\\/[^\\n]*)",
    "(&quot;(?:\\\\.|(?!&quot;)[^\\\\\\n])*&quot;)(?=\\s*:)",
    "(&quot;(?:\\\\.|(?!&quot;)[^\\\\\\n])*&quot;)",
    "((?<![-\\w.])(?:true|false|null)(?![-\\w]))",
    "((?<![-\\w.])(?:-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)(?![-\\w]))",
  ].join("|"),
  "gm",
);

const LISP_TOKEN_RE = new RegExp(
  [
    "(&quot;(?:\\\\.|(?!&quot;)[^\\\\\\n])*&quot;)",
    "&(?:amp|lt|gt|quot);",
    "(;[^\\n]*)",
    `(${KEYWORD_PATTERN})`,
    "((?<![-\\w.])(?:0x[0-9a-fA-F]+|\\d+(?:\\.\\d+)?)(?![-\\w]))",
  ].join("|"),
  "gm",
);

function highlightCode(escaped: string, lang: string): string {
  if (PLAIN_LANGS.has(lang)) return escaped;
  if (JSON_LANGS.has(lang)) {
    JSON_TOKEN_RE.lastIndex = 0;
    return escaped.replace(
      JSON_TOKEN_RE,
      (match, comment, key, str, keyword, num) => {
        if (comment) return `<span class="tok-comment">${comment}</span>`;
        if (key) return `<span class="tok-key">${key}</span>`;
        if (str) return `<span class="tok-string">${str}</span>`;
        if (keyword) return `<span class="tok-keyword">${keyword}</span>`;
        if (num) return `<span class="tok-number">${num}</span>`;
        return match;
      },
    );
  }
  if (SHELL_LANGS.has(lang)) {
    SHELL_TOKEN_RE.lastIndex = 0;
    return escaped.replace(
      SHELL_TOKEN_RE,
      (match, comment, str, cmd, keyword, num) => {
        if (comment) return `<span class="tok-comment">${comment}</span>`;
        if (str) return `<span class="tok-string">${str}</span>`;
        if (cmd) return `<span class="tok-cmd">${cmd}</span>`;
        if (keyword) return `<span class="tok-keyword">${keyword}</span>`;
        if (num) return `<span class="tok-number">${num}</span>`;
        return match;
      },
    );
  }
  if (LISP_LANGS.has(lang)) {
    LISP_TOKEN_RE.lastIndex = 0;
    return escaped.replace(
      LISP_TOKEN_RE,
      (match, str, comment, keyword, num) => {
        if (str) return `<span class="tok-string">${str}</span>`;
        if (comment) return `<span class="tok-comment">${comment}</span>`;
        if (keyword) return `<span class="tok-keyword">${keyword}</span>`;
        if (num) return `<span class="tok-number">${num}</span>`;
        return match;
      },
    );
  }
  CODE_TOKEN_RE.lastIndex = 0;
  return escaped.replace(
    CODE_TOKEN_RE,
    (match, comment, str, cmd, keyword, num) => {
      if (comment) return `<span class="tok-comment">${comment}</span>`;
      if (str) return `<span class="tok-string">${str}</span>`;
      if (cmd) return `<span class="tok-cmd">${cmd}</span>`;
      if (keyword) return `<span class="tok-keyword">${keyword}</span>`;
      if (num) return `<span class="tok-number">${num}</span>`;
      return match;
    },
  );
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
  const lowerLang = rawLang.toLowerCase();
  const langLabel = rawLang ? escapeHtml(lowerLang) : "text";
  const langClass = rawLang ? ` class="language-${escapeHtml(rawLang)}"` : "";
  const highlighted = highlightCode(escaped, lowerLang);
  return (
    `<div class="code-block">` +
    `<div class="code-block-header">` +
    `<span class="code-block-lang">${langLabel}</span>` +
    `<button type="button" class="code-copy-btn" aria-label="Copy ${langLabel} code">[copy]</button>` +
    `<span class="sr-only" role="status"></span>` +
    `</div>` +
    `<pre><code${langClass}>${highlighted}</code></pre>` +
    `</div>`
  );
};

marked.use({ renderer });

let lightboxDialog: HTMLDialogElement | null = null;
let lightboxImg: HTMLImageElement | null = null;
let lightboxCaption: HTMLSpanElement | null = null;

function isBadgeImage(img: HTMLImageElement): boolean {
  if (img.closest("a") !== null) return true;
  const src = (img.getAttribute("src") ?? "").toLowerCase();
  return src.includes("shields.io") || src.includes("badge");
}

function getLightbox(): {
  dialog: HTMLDialogElement;
  img: HTMLImageElement;
  caption: HTMLSpanElement;
} {
  if (lightboxDialog && lightboxImg && lightboxCaption) {
    return {
      dialog: lightboxDialog,
      img: lightboxImg,
      caption: lightboxCaption,
    };
  }

  const dialog = document.createElement("dialog");
  dialog.className = "tui-lightbox";
  dialog.setAttribute("closedby", "any");
  dialog.setAttribute("aria-labelledby", "tui-lightbox-caption");

  const header = document.createElement("div");
  header.className = "tui-lightbox-header";

  const caption = document.createElement("span");
  caption.id = "tui-lightbox-caption";
  caption.className = "tui-lightbox-caption";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "tui-lightbox-close";
  closeBtn.textContent = "[×] close";
  closeBtn.setAttribute("aria-label", "Close image preview");
  closeBtn.addEventListener("click", () => dialog.close());

  header.append(caption, closeBtn);

  const stage = document.createElement("div");
  stage.className = "tui-lightbox-stage";

  const img = document.createElement("img");
  img.className = "tui-lightbox-img";
  img.alt = "";

  stage.append(img);
  dialog.append(header, stage);

  // Fallback for browsers without native closedby="any" support (e.g. Safari)
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) {
        dialog.close();
      }
    });
  }

  document.body.append(dialog);
  lightboxDialog = dialog;
  lightboxImg = img;
  lightboxCaption = caption;

  return { dialog, img, caption };
}

function openLightbox(source: HTMLImageElement): void {
  const { dialog, img, caption } = getLightbox();
  img.src = source.currentSrc || source.src;
  img.alt = source.alt;
  caption.textContent = source.alt.trim() || "Image preview";
  if (!dialog.open) {
    dialog.showModal();
  }
}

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

  // Enable native <dialog> click-to-zoom lightbox on non-badge markdown images.
  for (const img of Array.from(el.querySelectorAll("img"))) {
    if (isBadgeImage(img)) continue;
    img.classList.add("tui-zoomable");
    img.title = "Click to zoom";
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-haspopup", "dialog");
    img.addEventListener("click", () => openLightbox(img));
    img.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(img);
      }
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
