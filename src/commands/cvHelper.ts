import { CV_VARIANTS, type CvVariant } from "../data/cv";

export interface CvCardOptions {
  variant?: CvVariant;
  title: string;
  detail: string;
  linkLabel: string;
  onOpenRoute?: (route: string) => void;
}

export function triggerCvDownload(variant: CvVariant = "tech"): void {
  const doc = CV_VARIANTS[variant];
  const link = document.createElement("a");
  link.href = doc.url;
  link.download = doc.filename;
  link.style.display = "none";
  document.body.append(link);
  link.click();
  link.remove();
}

export function createCvCard(options: CvCardOptions): HTMLElement {
  const doc = CV_VARIANTS[options.variant ?? "tech"];

  const card = document.createElement("div");
  card.className = "terminal-cv";

  const title = document.createElement("div");
  title.className = "terminal-cv-title";
  title.textContent = options.title;

  const detail = document.createElement("p");
  detail.className = "terminal-cv-detail";
  detail.textContent = options.detail;

  const actions = document.createElement("div");
  actions.className = "terminal-cv-actions";

  const downloadLink = document.createElement("a");
  downloadLink.className = "terminal-cv-link";
  downloadLink.href = doc.url;
  downloadLink.download = doc.filename;
  downloadLink.setAttribute("aria-label", `Download ${options.linkLabel}`);

  const glyph = document.createElement("span");
  glyph.className = "tui-cta-glyph";
  glyph.setAttribute("aria-hidden", "true");
  glyph.textContent = "[↓]";

  downloadLink.append(glyph, ` ${options.linkLabel}`);

  const viewerLink = document.createElement("a");
  viewerLink.className = "terminal-cv-link";
  viewerLink.href = doc.hash;
  viewerLink.dataset.terminalOpenRoute = doc.hash;
  viewerLink.setAttribute("aria-label", `Open ${doc.shortLabel} in viewer`);
  if (options.onOpenRoute) {
    const onOpenRoute = options.onOpenRoute;
    viewerLink.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return;
      }
      event.preventDefault();
      onOpenRoute(doc.hash);
    });
  }

  const viewerGlyph = document.createElement("span");
  viewerGlyph.className = "tui-cta-glyph";
  viewerGlyph.setAttribute("aria-hidden", "true");
  viewerGlyph.textContent = "[→]";

  viewerLink.append(viewerGlyph, ` open ${doc.hash}`);

  actions.append(downloadLink, viewerLink);
  card.append(title, detail, actions);
  return card;
}
