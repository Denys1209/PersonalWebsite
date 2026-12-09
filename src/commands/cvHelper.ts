import cvUrl from "../content/cv.pdf?url";

export interface CvCardOptions {
  title: string;
  detail: string;
  linkLabel: string;
}

export function triggerCvDownload(): void {
  const link = document.createElement("a");
  link.href = cvUrl;
  link.download = "cv.pdf";
  link.style.display = "none";
  document.body.append(link);
  link.click();
  link.remove();
}

export function createCvCard(options: CvCardOptions): HTMLElement {
  const card = document.createElement("div");
  card.className = "terminal-cv";

  const title = document.createElement("div");
  title.className = "terminal-cv-title";
  title.textContent = options.title;

  const detail = document.createElement("p");
  detail.className = "terminal-cv-detail";
  detail.textContent = options.detail;

  const link = document.createElement("a");
  link.className = "terminal-cv-link";
  link.href = cvUrl;
  link.download = "cv.pdf";
  link.setAttribute("aria-label", `Download ${options.linkLabel}`);

  const glyph = document.createElement("span");
  glyph.className = "tui-cta-glyph";
  glyph.setAttribute("aria-hidden", "true");
  glyph.textContent = "[↓]";

  link.append(glyph, ` ${options.linkLabel}`);
  card.append(title, detail, link);
  return card;
}
