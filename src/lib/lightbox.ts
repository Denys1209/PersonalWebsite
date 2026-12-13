let lightboxDialog: HTMLDialogElement | null = null;
let lightboxImg: HTMLImageElement | null = null;
let lightboxSvgWrap: HTMLDivElement | null = null;
let lightboxCaption: HTMLSpanElement | null = null;
let lightboxCloseBtn: HTMLButtonElement | null = null;

export function isBadgeImage(img: HTMLImageElement): boolean {
  if (img.closest("a") !== null) return true;
  const src = (img.getAttribute("src") ?? "").toLowerCase();
  return src.includes("shields.io") || src.includes("badge");
}

function getLightbox(): {
  dialog: HTMLDialogElement;
  img: HTMLImageElement;
  svgWrap: HTMLDivElement;
  caption: HTMLSpanElement;
  closeBtn: HTMLButtonElement;
} {
  if (
    lightboxDialog &&
    lightboxImg &&
    lightboxSvgWrap &&
    lightboxCaption &&
    lightboxCloseBtn
  ) {
    return {
      dialog: lightboxDialog,
      img: lightboxImg,
      svgWrap: lightboxSvgWrap,
      caption: lightboxCaption,
      closeBtn: lightboxCloseBtn,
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
  closeBtn.addEventListener("click", () => closeLightbox());

  header.append(caption, closeBtn);

  const stage = document.createElement("div");
  stage.className = "tui-lightbox-stage";

  const img = document.createElement("img");
  img.className = "tui-lightbox-img";
  img.alt = "";

  const svgWrap = document.createElement("div");
  svgWrap.className = "tui-lightbox-svg-wrap";
  svgWrap.hidden = true;

  stage.append(img, svgWrap);
  dialog.append(header, stage);

  dialog.addEventListener("close", () => {
    svgWrap.hidden = true;
    svgWrap.replaceChildren();
  });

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
        closeLightbox();
      }
    });
  }

  document.body.append(dialog);
  lightboxDialog = dialog;
  lightboxImg = img;
  lightboxSvgWrap = svgWrap;
  lightboxCaption = caption;
  lightboxCloseBtn = closeBtn;

  return { dialog, img, svgWrap, caption, closeBtn };
}

export function openLightbox(source: HTMLImageElement): void {
  const { dialog, img, svgWrap, caption, closeBtn } = getLightbox();
  if (!dialog.isConnected) {
    document.body.append(dialog);
  }
  svgWrap.hidden = true;
  svgWrap.replaceChildren();
  img.hidden = false;
  img.src = source.currentSrc || source.src;
  img.alt = source.alt;
  caption.textContent = source.alt.trim() || "Image preview";
  closeBtn.setAttribute("aria-label", "Close image preview");
  if (!dialog.open) {
    dialog.showModal();
  }
}

function getSvgNaturalWidth(svg: SVGSVGElement): number | null {
  const viewBox = svg.getAttribute("viewBox");
  if (!viewBox) return null;
  const parts = viewBox
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (parts.length === 4 && Number.isFinite(parts[2]) && parts[2] > 0) {
    return parts[2];
  }
  return null;
}

export function openSvgLightbox(
  source: SVGSVGElement,
  title = "Diagram preview",
): void {
  const { dialog, img, svgWrap, caption, closeBtn } = getLightbox();
  if (!dialog.isConnected) {
    document.body.append(dialog);
  }

  img.hidden = true;
  img.removeAttribute("src");
  img.alt = "";

  const clone = source.cloneNode(true) as SVGSVGElement;
  if (clone.id) {
    const oldId = clone.id;
    const newId = `lightbox-${oldId}`;
    clone.id = newId;
    for (const styleEl of Array.from(clone.querySelectorAll("style"))) {
      if (styleEl.textContent) {
        styleEl.textContent = styleEl.textContent.replaceAll(
          `#${oldId}`,
          `#${newId}`,
        );
      }
    }
  }

  const naturalWidth = getSvgNaturalWidth(source);
  clone.removeAttribute("height");
  clone.style.maxWidth = "none";
  clone.style.height = "auto";
  if (naturalWidth !== null) {
    clone.style.width = `${Math.max(Math.round(naturalWidth), 680)}px`;
  } else {
    clone.style.width = "100%";
  }

  svgWrap.replaceChildren(clone);
  svgWrap.hidden = false;
  caption.textContent = title.trim() || "Diagram preview";
  closeBtn.setAttribute("aria-label", "Close diagram preview");

  if (!dialog.open) {
    dialog.showModal();
  }
}

export function closeLightbox(): void {
  if (lightboxDialog?.open) {
    lightboxDialog.close();
  }
}

export function destroyLightbox(): void {
  if (lightboxDialog) {
    if (lightboxDialog.open) {
      lightboxDialog.close();
    }
    lightboxDialog.remove();
    lightboxDialog = null;
    lightboxImg = null;
    lightboxSvgWrap = null;
    lightboxCaption = null;
    lightboxCloseBtn = null;
  }
}

export function wireZoomableImage(img: HTMLImageElement): void {
  if (isBadgeImage(img) || img.closest(".tui-zoom-btn") !== null) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "tui-zoom-btn";
  btn.title = "Click to zoom";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.setAttribute("aria-label", img.alt.trim() || "Zoom image");
  btn.addEventListener("click", () => openLightbox(img));

  img.classList.add("tui-zoomable");
  img.before(btn);
  btn.append(img);
}

function getDiagramLabel(mermaidEl: HTMLElement): string {
  let prev = mermaidEl.previousElementSibling;
  while (prev) {
    if (/^H[1-4]$/.test(prev.tagName)) {
      const text = prev.textContent?.trim();
      if (text) return `${text} diagram`;
    }
    prev = prev.previousElementSibling;
  }
  return "Diagram preview";
}

export function wireZoomableMermaid(mermaidEl: HTMLElement): void {
  const svg = mermaidEl.querySelector<SVGSVGElement>("svg");
  if (!svg || svg.closest(".tui-mermaid-zoom-btn") !== null) return;

  const label = getDiagramLabel(mermaidEl);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "tui-mermaid-zoom-btn";
  btn.title = "Click to zoom diagram";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.setAttribute("aria-label", `Zoom ${label}`);
  btn.addEventListener("click", () => openSvgLightbox(svg, label));

  const hint = document.createElement("span");
  hint.className = "tui-mermaid-zoom-hint";
  hint.setAttribute("aria-hidden", "true");
  hint.textContent = "[zoom]";

  mermaidEl.classList.add("mermaid--zoomable");
  svg.before(btn);
  btn.append(hint, svg);
}
