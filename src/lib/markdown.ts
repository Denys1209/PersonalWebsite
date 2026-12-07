import { marked } from "marked";
import { escapeHtml, highlightCode } from "./highlight";
import { wireZoomableImage } from "./lightbox";

const DANGEROUS_ELEMENTS = "script, iframe, object, embed";
const URL_ATTRIBUTES = new Set([
  "href",
  "src",
  "xlink:href",
  "action",
  "formaction",
  "poster",
]);

export function sanitizeHtml(html: string): DocumentFragment {
  const template = document.createElement("template");
  template.innerHTML = html;

  for (const dangerous of Array.from(
    template.content.querySelectorAll(DANGEROUS_ELEMENTS),
  )) {
    dangerous.remove();
  }

  for (const el of Array.from(template.content.querySelectorAll("*"))) {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith("on") || name === "srcdoc") {
        el.removeAttribute(attr.name);
        continue;
      }
      if (URL_ATTRIBUTES.has(name)) {
        const normalized = Array.from(attr.value)
          .filter((ch) => ch.charCodeAt(0) > 0x20)
          .join("")
          .toLowerCase();
        if (
          normalized.startsWith("javascript:") ||
          normalized.startsWith("vbscript:")
        ) {
          el.removeAttribute(attr.name);
        }
      }
    }
  }

  return template.content;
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

export async function renderMarkdown(markdown: string): Promise<HTMLElement> {
  const el = document.createElement("div");
  el.className = "markdown";
  const rawHtml = await marked.parse(markdown);
  el.append(sanitizeHtml(rawHtml));

  // Wrap tables so wide multi-column tables scroll cleanly inside TUI panels.
  for (const table of Array.from(el.querySelectorAll("table"))) {
    const wrap = document.createElement("div");
    wrap.className = "markdown-table-wrap";
    table.before(wrap);
    wrap.append(table);
  }

  // Wire TUI code block [copy] buttons with clipboard + fallback feedback.
  for (const block of Array.from(
    el.querySelectorAll<HTMLElement>(".code-block"),
  )) {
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

  // Configure lazy loading and native <dialog> lightbox on rendered images.
  for (const img of Array.from(el.querySelectorAll("img"))) {
    img.loading = "lazy";
    img.decoding = "async";
    wireZoomableImage(img);
  }

  return el;
}
