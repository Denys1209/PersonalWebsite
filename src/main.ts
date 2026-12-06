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
