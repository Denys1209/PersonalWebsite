let lightboxDialog: HTMLDialogElement | null = null;
let lightboxImg: HTMLImageElement | null = null;
let lightboxCaption: HTMLSpanElement | null = null;

export function isBadgeImage(img: HTMLImageElement): boolean {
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
  closeBtn.addEventListener("click", () => closeLightbox());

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
        closeLightbox();
      }
    });
  }

  document.body.append(dialog);
  lightboxDialog = dialog;
  lightboxImg = img;
  lightboxCaption = caption;

  return { dialog, img, caption };
}

export function openLightbox(source: HTMLImageElement): void {
  const { dialog, img, caption } = getLightbox();
  if (!dialog.isConnected) {
    document.body.append(dialog);
  }
  img.src = source.currentSrc || source.src;
  img.alt = source.alt;
  caption.textContent = source.alt.trim() || "Image preview";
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
    lightboxCaption = null;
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
