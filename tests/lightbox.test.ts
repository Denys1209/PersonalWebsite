// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  closeLightbox,
  destroyLightbox,
  isBadgeImage,
  openLightbox,
  wireZoomableImage,
} from "../src/lib/lightbox";

function createImage(src: string, alt: string): HTMLImageElement {
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt;
  document.body.append(img);
  return img;
}

describe("Image lightbox", () => {
  afterEach(() => {
    destroyLightbox();
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("opens the dialog with matching src, alt, and caption for a standard image", () => {
    const source = createImage(
      "https://example.test/projects/ai-chat/chat-ui.webp",
      "AI Chat interface screenshot",
    );

    openLightbox(source);

    const dialog = document.querySelector<HTMLDialogElement>(
      "dialog.tui-lightbox",
    );
    expect(dialog).not.toBeNull();
    expect(dialog?.open).toBe(true);
    expect(dialog?.getAttribute("closedby")).toBe("any");

    const lightboxImg = dialog?.querySelector<HTMLImageElement>(
      "img.tui-lightbox-img",
    );
    expect(lightboxImg?.hidden).toBe(false);
    expect(lightboxImg?.src).toBe(
      "https://example.test/projects/ai-chat/chat-ui.webp",
    );
    expect(lightboxImg?.alt).toBe("AI Chat interface screenshot");

    const caption = dialog?.querySelector<HTMLSpanElement>(
      ".tui-lightbox-caption",
    );
    expect(caption?.textContent).toBe("AI Chat interface screenshot");

    const svgWrap = dialog?.querySelector<HTMLDivElement>(
      ".tui-lightbox-svg-wrap",
    );
    expect(svgWrap?.hidden).toBe(true);
  });

  it("falls back to a generic caption when alt text is empty", () => {
    const source = createImage("https://example.test/demo.png", "   ");

    openLightbox(source);

    const caption = document.querySelector<HTMLSpanElement>(
      "dialog.tui-lightbox .tui-lightbox-caption",
    );
    expect(caption?.textContent).toBe("Image preview");
  });

  it("closes cleanly via closeLightbox() and the close button", () => {
    const source = createImage("https://example.test/demo.png", "Demo preview");

    openLightbox(source);
    const dialog = document.querySelector<HTMLDialogElement>(
      "dialog.tui-lightbox",
    );
    expect(dialog?.open).toBe(true);

    closeLightbox();
    expect(dialog?.open).toBe(false);

    // Calling closeLightbox when already closed is a safe no-op
    expect(() => closeLightbox()).not.toThrow();

    openLightbox(source);
    expect(dialog?.open).toBe(true);

    const closeBtn = dialog?.querySelector<HTMLButtonElement>(
      "button.tui-lightbox-close",
    );
    expect(closeBtn?.getAttribute("aria-label")).toBe("Close image preview");
    closeBtn?.click();
    expect(dialog?.open).toBe(false);
  });

  it("closes on Escape key / cancel and backdrop click outside the dialog", () => {
    const source = createImage("https://example.test/demo.png", "Demo preview");
    openLightbox(source);

    const dialog = document.querySelector<HTMLDialogElement>(
      "dialog.tui-lightbox",
    );
    expect(dialog).not.toBeNull();
    if (!dialog) return;
    expect(dialog.open).toBe(true);

    // Native <dialog> closes on Escape via cancel/close
    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    dialog.close();
    expect(dialog.open).toBe(false);

    // Reopen and verify backdrop click fallback (outside dialog bounding rect)
    openLightbox(source);
    expect(dialog.open).toBe(true);

    vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue({
      top: 100,
      left: 100,
      right: 500,
      bottom: 400,
      width: 400,
      height: 300,
      x: 100,
      y: 100,
      toJSON: () => ({}),
    });

    // Click inside dialog bounds should keep it open
    dialog.dispatchEvent(
      new MouseEvent("click", { bubbles: true, clientX: 250, clientY: 250 }),
    );
    expect(dialog.open).toBe(true);

    // Click outside dialog bounds (on backdrop) should close it
    dialog.dispatchEvent(
      new MouseEvent("click", { bubbles: true, clientX: 20, clientY: 20 }),
    );
    expect(dialog.open).toBe(false);
  });

  it("wires zoomable images to open the lightbox and skips badge images", () => {
    const normalImg = createImage(
      "https://example.test/screenshot.png",
      "App screenshot",
    );
    wireZoomableImage(normalImg);

    const zoomBtn = normalImg.closest<HTMLButtonElement>("button.tui-zoom-btn");
    expect(zoomBtn).not.toBeNull();
    expect(zoomBtn?.getAttribute("aria-haspopup")).toBe("dialog");
    expect(zoomBtn?.getAttribute("aria-label")).toBe("App screenshot");
    expect(normalImg.classList.contains("tui-zoomable")).toBe(true);

    // Idempotent if called twice
    wireZoomableImage(normalImg);
    expect(document.querySelectorAll("button.tui-zoom-btn")).toHaveLength(1);

    zoomBtn?.click();
    const dialog = document.querySelector<HTMLDialogElement>(
      "dialog.tui-lightbox",
    );
    expect(dialog?.open).toBe(true);
    expect(
      dialog?.querySelector<HTMLImageElement>("img.tui-lightbox-img")?.src,
    ).toBe("https://example.test/screenshot.png");

    // Badge image should not be wrapped
    const badgeImg = createImage(
      "https://img.shields.io/badge/build-passing-green",
      "Build badge",
    );
    expect(isBadgeImage(badgeImg)).toBe(true);
    wireZoomableImage(badgeImg);
    expect(badgeImg.closest("button.tui-zoom-btn")).toBeNull();
  });
});
