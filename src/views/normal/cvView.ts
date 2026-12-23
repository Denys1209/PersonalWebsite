import "../../styles/components/cv.css";
import {
  CV_VARIANT_ORDER,
  CV_VARIANTS,
  type CvVariant,
  PDF_VIEWER_FRAGMENT,
} from "../../data/cv";
import { buildBreadcrumbs } from "./breadcrumbs";

export interface CvViewResult {
  panel: HTMLElement;
  statusDetail: string;
  onStatusChange: (cb: (detail: string) => void) => void;
  destroy: () => void;
}

function makeActionChip(
  glyph: string,
  label: string,
  href: string,
  options?: { primary?: boolean; download?: string; external?: boolean },
): HTMLAnchorElement {
  const a = document.createElement("a");
  a.className = options?.primary
    ? "tui-cta-chip tui-cta-chip--primary"
    : "tui-cta-chip";
  a.href = href;
  if (options?.download) a.download = options.download;
  if (options?.external) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  const g = document.createElement("span");
  g.className = "tui-cta-glyph";
  g.setAttribute("aria-hidden", "true");
  g.textContent = `[${glyph}]`;
  a.append(g, " ", label);
  return a;
}

/** Builds the dedicated `/cv` view with TUI switcher between 1-page Tech and 2-page Extended CVs. */
export function buildCvView(
  initialVariant: CvVariant,
  onSelectVariant: (variant: CvVariant) => void,
): CvViewResult {
  let activeVariant: CvVariant = initialVariant;
  let statusListener: ((detail: string) => void) | null = null;

  const panel = document.createElement("section");
  panel.className = "tui-panel";

  const header = document.createElement("div");
  header.className = "tui-panel-header";

  const meta = document.createElement("span");
  meta.className = "tui-panel-meta";

  const headerActions = document.createElement("div");
  headerActions.className = "tui-panel-header-actions";
  headerActions.append(meta);
  header.append(buildBreadcrumbs("/cv"), headerActions);

  const body = document.createElement("div");
  body.className = "tui-panel-body cv-panel-body";

  // Banner
  const banner = document.createElement("div");
  banner.className = "cv-banner";

  const prompt = document.createElement("div");
  prompt.className = "cv-prompt";
  const userSpan = document.createElement("span");
  userSpan.className = "cv-prompt-user";
  userSpan.textContent = "guest@denys";
  const cwdSpan = document.createElement("span");
  cwdSpan.className = "cv-prompt-cwd";
  cwdSpan.textContent = "~";
  const cmdSpan = document.createElement("span");
  cmdSpan.className = "cv-prompt-cmd";
  const cursor = document.createElement("span");
  cursor.className = "cv-prompt-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.textContent = "█";
  prompt.append(userSpan, ":", cwdSpan, "$ ", cmdSpan, cursor);

  const bannerTop = document.createElement("div");
  bannerTop.className = "cv-banner-top";
  const title = document.createElement("h1");
  title.className = "cv-title";
  title.textContent = "Curriculum Vitae";
  const subtitle = document.createElement("span");
  subtitle.className = "cv-subtitle";
  subtitle.textContent = "A4 PDF · selectable text · clickable links";
  bannerTop.append(title, subtitle);

  const desc = document.createElement("p");
  desc.className = "cv-desc";

  const toolbar = document.createElement("div");
  toolbar.className = "cv-toolbar";

  const switcher = document.createElement("div");
  switcher.className = "cv-switcher";
  switcher.setAttribute("role", "group");
  switcher.setAttribute("aria-label", "CV version");

  const buttons = new Map<CvVariant, HTMLButtonElement>();
  for (const variantId of CV_VARIANT_ORDER) {
    const doc = CV_VARIANTS[variantId];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cv-switch-btn";
    btn.dataset.cvVariant = variantId;

    const keySpan = document.createElement("span");
    keySpan.className = "cv-switch-key";
    keySpan.setAttribute("aria-hidden", "true");
    keySpan.textContent = `[${doc.key}]`;

    btn.append(keySpan, doc.label);
    btn.addEventListener("click", () => {
      if (variantId === activeVariant) return;
      applyVariant(variantId, true);
    });
    buttons.set(variantId, btn);
    switcher.append(btn);
  }

  const actions = document.createElement("div");
  actions.className = "cv-actions";

  const initialDoc = CV_VARIANTS[activeVariant];
  const downloadBtn = makeActionChip("↓", "download pdf", initialDoc.url, {
    primary: true,
    download: initialDoc.filename,
  });
  downloadBtn.dataset.cvAction = "download";

  const openTabBtn = makeActionChip("↗", "open in new tab", initialDoc.url, {
    external: true,
  });
  openTabBtn.dataset.cvAction = "open";

  actions.append(downloadBtn, openTabBtn);
  toolbar.append(switcher, actions);

  const liveRegion = document.createElement("span");
  liveRegion.className = "sr-only";
  liveRegion.setAttribute("aria-live", "polite");

  banner.append(prompt, bannerTop, desc, toolbar, liveRegion);

  // Embedded PDF viewer shell
  const viewerShell = document.createElement("div");
  viewerShell.className = "cv-viewer-shell";

  const viewerBar = document.createElement("div");
  viewerBar.className = "cv-viewer-bar";
  const viewerFile = document.createElement("span");
  viewerFile.className = "cv-viewer-file";
  const viewerBadge = document.createElement("span");
  viewerBadge.className = "cv-viewer-badge";
  viewerBar.append(viewerFile, viewerBadge);

  const frame = document.createElement("iframe");
  frame.className = "cv-frame";
  frame.loading = "lazy";
  frame.setAttribute("loading", "lazy");

  const desktopQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(min-width: 640px)")
      : null;
  const shouldLoadFrame = () => (desktopQuery ? desktopQuery.matches : true);

  // Mobile CV Preview Card (shown on < 640px where inline PDF iframes break)
  const mobileCard = document.createElement("div");
  mobileCard.className = "cv-mobile-card";
  mobileCard.dataset.cvMobileCard = "";

  const mobileHead = document.createElement("div");
  mobileHead.className = "cv-mobile-card-head";
  const mobileKicker = document.createElement("span");
  mobileKicker.className = "cv-mobile-card-kicker";
  mobileKicker.textContent = "MOBILE PDF SUMMARY";
  const mobileTitle = document.createElement("h2");
  mobileTitle.className = "cv-mobile-card-title";
  mobileTitle.dataset.cvMobileTitle = "";
  mobileHead.append(mobileKicker, mobileTitle);

  const mobileMeta = document.createElement("dl");
  mobileMeta.className = "cv-mobile-meta";

  const makeMetaRow = (label: string, attrName: string) => {
    const dt = document.createElement("dt");
    dt.className = "cv-mobile-meta-key";
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.className = "cv-mobile-meta-val";
    dd.dataset[attrName] = "";
    mobileMeta.append(dt, dd);
    return dd;
  };

  const mobileFilename = makeMetaRow("file", "cvMobileFilename");
  const mobilePages = makeMetaRow("pages", "cvMobilePages");
  const mobileFormat = makeMetaRow("format", "cvMobileFormat");
  const mobileAudience = makeMetaRow("audience", "cvMobileAudience");

  const mobileHighlightsWrap = document.createElement("div");
  mobileHighlightsWrap.className = "cv-mobile-highlights-wrap";
  const mobileHighlightsLabel = document.createElement("p");
  mobileHighlightsLabel.className = "cv-mobile-highlights-label";
  mobileHighlightsLabel.textContent = "Key highlights";
  const mobileHighlights = document.createElement("ul");
  mobileHighlights.className = "cv-mobile-highlights";
  mobileHighlights.setAttribute("role", "list");
  mobileHighlights.dataset.cvMobileHighlights = "";
  mobileHighlightsWrap.append(mobileHighlightsLabel, mobileHighlights);

  const mobileActions = document.createElement("div");
  mobileActions.className = "cv-mobile-actions";

  const mobileDownloadBtn = makeActionChip(
    "↓",
    "Download PDF",
    initialDoc.url,
    {
      primary: true,
      download: initialDoc.filename,
    },
  );
  mobileDownloadBtn.classList.add("cv-mobile-action-btn");
  mobileDownloadBtn.dataset.cvMobileAction = "download";

  const mobileOpenTabBtn = makeActionChip(
    "↗",
    "Open PDF in New Tab",
    initialDoc.url,
    { external: true },
  );
  mobileOpenTabBtn.classList.add("cv-mobile-action-btn");
  mobileOpenTabBtn.dataset.cvMobileAction = "open";

  mobileActions.append(mobileDownloadBtn, mobileOpenTabBtn);
  mobileCard.append(
    mobileHead,
    mobileMeta,
    mobileHighlightsWrap,
    mobileActions,
  );

  viewerShell.append(viewerBar, frame, mobileCard);

  const syncFrameSrc = () => {
    const doc = CV_VARIANTS[activeVariant];
    frame.title = doc.iframeTitle;
    if (shouldLoadFrame()) {
      const targetSrc = `${doc.url}${PDF_VIEWER_FRAGMENT}`;
      if (frame.getAttribute("src") !== targetSrc) {
        frame.src = targetSrc;
      }
    } else if (frame.hasAttribute("src")) {
      frame.removeAttribute("src");
    }
  };

  const handleMediaChange = () => {
    if (!panel.isConnected) {
      destroy();
      return;
    }
    syncFrameSrc();
  };

  const destroy = () => {
    desktopQuery?.removeEventListener?.("change", handleMediaChange);
  };

  desktopQuery?.addEventListener?.("change", handleMediaChange);

  const applyVariant = (variantId: CvVariant, notify: boolean) => {
    activeVariant = variantId;
    const doc = CV_VARIANTS[variantId];

    meta.textContent = doc.meta;
    cmdSpan.textContent = `open ~/${doc.filename}`;
    desc.textContent = doc.description;

    for (const [id, btn] of buttons) {
      btn.setAttribute("aria-pressed", id === variantId ? "true" : "false");
    }

    downloadBtn.href = doc.url;
    downloadBtn.download = doc.filename;
    openTabBtn.href = doc.url;

    viewerFile.textContent = `~/${doc.filename}`;
    viewerBadge.textContent = doc.shortLabel;
    syncFrameSrc();

    mobileTitle.textContent = doc.shortLabel;
    mobileFilename.textContent = doc.filename;
    mobilePages.textContent = doc.pages;
    mobileFormat.textContent = doc.format;
    mobileAudience.textContent = doc.audience;
    mobileHighlights.replaceChildren(
      ...doc.highlights.map((item) => {
        const li = document.createElement("li");
        li.className = "cv-mobile-highlight-item";
        const marker = document.createElement("span");
        marker.className = "cv-mobile-highlight-marker";
        marker.setAttribute("aria-hidden", "true");
        marker.textContent = "›";
        li.append(marker, item);
        return li;
      }),
    );
    mobileDownloadBtn.href = doc.url;
    mobileDownloadBtn.download = doc.filename;
    mobileOpenTabBtn.href = doc.url;

    if (notify) {
      liveRegion.textContent = `Switched to ${doc.shortLabel} (${doc.filename}).`;
      onSelectVariant(variantId);
      statusListener?.(doc.statusDetail);
    }
  };

  applyVariant(activeVariant, false);

  body.append(banner, viewerShell);
  panel.append(header, body);

  return {
    panel,
    statusDetail: CV_VARIANTS[activeVariant].statusDetail,
    onStatusChange(cb) {
      statusListener = cb;
    },
    destroy,
  };
}
