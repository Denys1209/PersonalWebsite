import { Marked, Renderer } from "marked";
import { escapeHtml, highlightCode } from "./highlight";
import { isBadgeImage, wireZoomableImage } from "./lightbox";

const ALLOWED_TAGS = new Set([
  "a",
  "blockquote",
  "br",
  "code",
  "dd",
  "del",
  "details",
  "div",
  "dl",
  "dt",
  "em",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "img",
  "kbd",
  "li",
  "ol",
  "p",
  "pre",
  "span",
  "strong",
  "sub",
  "summary",
  "sup",
  "table",
  "tbody",
  "td",
  "th",
  "thead",
  "tr",
  "ul",
]);

const ALLOWED_ATTRS = new Set([
  "href",
  "src",
  "alt",
  "title",
  "class",
  "align",
  "colspan",
  "rowspan",
  "target",
  "rel",
  "width",
  "height",
  "open",
  "start",
  "aria-label",
  "data-lang",
]);

const URL_ATTRS = new Set(["href", "src"]);
const SAFE_URL_SCHEMES = new Set(["http:", "https:", "mailto:"]);

function isSafeUrl(rawValue: string): boolean {
  const normalized = Array.from(rawValue)
    .filter((ch) => ch.charCodeAt(0) > 0x20)
    .join("")
    .toLowerCase();

  if (
    !normalized ||
    normalized.startsWith("//") ||
    normalized.startsWith("/\\") ||
    normalized.startsWith("\\")
  ) {
    return false;
  }
  if (
    normalized.startsWith("#") ||
    normalized.startsWith("./") ||
    normalized.startsWith("../") ||
    normalized.startsWith("/")
  ) {
    return true;
  }

  const schemeMatch = normalized.match(/^([a-z][a-z0-9+.-]*:)/);
  if (!schemeMatch) {
    return true;
  }

  return SAFE_URL_SCHEMES.has(schemeMatch[1]);
}

function sanitizeNode(node: Node): void {
  for (const child of Array.from(node.childNodes)) {
    if (child.nodeType === Node.COMMENT_NODE) {
      child.remove();
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) {
      continue;
    }

    const el = child as Element;
    const tag = el.tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) {
      el.remove();
      continue;
    }

    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (
        !ALLOWED_ATTRS.has(name) ||
        name.startsWith("on") ||
        name === "style" ||
        name === "srcset" ||
        name === "srcdoc"
      ) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (URL_ATTRS.has(name) && !isSafeUrl(attr.value)) {
        el.removeAttribute(attr.name);
      }
    }

    if (tag === "a" && el.hasAttribute("target")) {
      el.setAttribute("rel", "noopener noreferrer");
    }

    sanitizeNode(el);
  }
}

export function sanitizeHtml(html: string): DocumentFragment {
  const template = document.createElement("template");
  template.innerHTML = html;
  sanitizeNode(template.content);
  return template.content;
}

function legacyCopyText(text: string): boolean {
  const previousFocus =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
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

const renderer = new Renderer();

renderer.code = ({ text, lang }) => {
  const escaped = escapeHtml(text);
  const lowerLang = (lang ?? "").trim().split(/\s+/)[0].toLowerCase();
  if (lowerLang === "mermaid") {
    return `<div class="mermaid">${escaped}</div>`;
  }
  const langLabel = lowerLang ? escapeHtml(lowerLang) : "text";
  const langClass = lowerLang
    ? ` class="language-${escapeHtml(lowerLang)}"`
    : "";
  const highlighted = highlightCode(escaped, lowerLang);
  return (
    `<div class="code-block" data-lang="${langLabel}">` +
    `<div class="code-block-header">` +
    `<span class="code-block-lang">${langLabel}</span>` +
    `</div>` +
    `<pre><code${langClass}>${highlighted}</code></pre>` +
    `</div>`
  );
};

const markdownParser = new Marked({ renderer });

function isImageTable(table: HTMLTableElement): boolean {
  const contentImages = Array.from(
    table.querySelectorAll<HTMLImageElement>("td img"),
  ).filter((img) => !isBadgeImage(img));
  return contentImages.length >= 2;
}

function getTableLabel(table: HTMLTableElement): string {
  let prev = table.previousElementSibling;
  while (prev) {
    if (/^H[1-4]$/.test(prev.tagName)) {
      const heading = prev.textContent?.trim();
      if (heading) return `${heading} table`;
    }
    prev = prev.previousElementSibling;
  }
  return "Scrollable table";
}

function normalizeCalloutBlockquotes(root: HTMLElement): void {
  for (const p of Array.from(root.querySelectorAll("blockquote > p"))) {
    if (!p.querySelector("br")) continue;
    const groups: Node[][] = [[]];
    for (const child of Array.from(p.childNodes)) {
      if (
        child.nodeType === Node.ELEMENT_NODE &&
        (child as Element).tagName.toLowerCase() === "br"
      ) {
        groups.push([]);
      } else {
        groups[groups.length - 1].push(child);
      }
    }

    const nonEmptyGroups = groups.filter((group) =>
      group.some(
        (node) =>
          node.nodeType === Node.ELEMENT_NODE ||
          (node.textContent ?? "").trim().length > 0,
      ),
    );
    if (nonEmptyGroups.length <= 1) continue;

    const frag = document.createDocumentFragment();
    for (const group of nonEmptyGroups) {
      const lineP = document.createElement("p");
      lineP.className = "callout-line";
      lineP.append(...group);
      frag.append(lineP);
    }
    p.replaceWith(frag);
  }
}

export async function renderMarkdown(markdown: string): Promise<HTMLElement> {
  const el = document.createElement("div");
  el.className = "markdown";
  const rawHtml = await markdownParser.parse(markdown);
  el.append(sanitizeHtml(rawHtml));

  normalizeCalloutBlockquotes(el);

  // Open external http(s) links in a new tab with noopener noreferrer,
  // while leaving internal hash and relative links unchanged.
  for (const link of Array.from(
    el.querySelectorAll<HTMLAnchorElement>("a[href]"),
  )) {
    const href = (link.getAttribute("href") ?? "").trim();
    if (/^https?:/i.test(href)) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  }

  // Wrap tables so wide multi-column tables scroll cleanly inside TUI panels,
  // and tag screenshot/image tables so they stack into a 1-column gallery on mobile.
  for (const table of Array.from(el.querySelectorAll("table"))) {
    const wrap = document.createElement("div");
    wrap.className = "markdown-table-wrap";
    if (isImageTable(table)) {
      wrap.classList.add("markdown-table-wrap--gallery");
      table.classList.add("markdown-image-table");
    } else {
      wrap.tabIndex = 0;
      wrap.setAttribute("role", "region");
      wrap.setAttribute("aria-label", getTableLabel(table));
    }
    table.before(wrap);
    wrap.append(table);
  }

  // Wire TUI code block [copy] buttons with clipboard + fallback feedback.
  for (const block of Array.from(
    el.querySelectorAll<HTMLElement>(".code-block"),
  )) {
    const header = block.querySelector<HTMLElement>(".code-block-header");
    const codeEl = block.querySelector<HTMLElement>("pre code");
    if (!header || !codeEl) continue;

    const langLabel = block.dataset.lang || "text";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "code-copy-btn";
    btn.setAttribute("aria-label", `Copy ${langLabel} code`);
    btn.textContent = "[copy]";

    const statusEl = document.createElement("span");
    statusEl.className = "sr-only";
    statusEl.setAttribute("role", "status");

    header.append(btn, statusEl);

    btn.addEventListener("click", async () => {
      const code = codeEl.textContent ?? "";
      const ok = await copyTextToClipboard(code);

      const pending = copyTimers.get(btn);
      if (pending !== undefined) {
        window.clearTimeout(pending);
      }

      btn.textContent = ok ? "[copied ✓]" : "[failed]";
      btn.dataset.state = ok ? "copied" : "failed";

      let message = ok ? "Copied" : "Copy failed";
      if (message === lastCopyAnnouncement) message += "\u00A0";
      lastCopyAnnouncement = message;
      statusEl.textContent = message;

      const timer = window.setTimeout(() => {
        btn.textContent = "[copy]";
        delete btn.dataset.state;
        statusEl.textContent = "";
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
