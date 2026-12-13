import { describe, expect, it } from "vitest";
import indexHtml from "../index.html?raw";
import faviconSvg from "../public/favicon.svg?raw";

describe("Website favicon configuration", () => {
  it("provides a valid SVG file in public/favicon.svg", () => {
    expect(faviconSvg.trim()).toContain("<svg");
    expect(faviconSvg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(faviconSvg).toContain("</svg>");
  });

  it("links favicon using Vite BASE_URL rather than a root-absolute path", () => {
    const iconLinkMatch = indexHtml.match(/<link\b[^>]*rel="icon"[^>]*>/i);
    expect(iconLinkMatch).not.toBeNull();

    const iconLink = iconLinkMatch?.[0] ?? "";
    expect(iconLink).toContain('type="image/svg+xml"');
    expect(iconLink).toMatch(/href="(%BASE_URL%|\.\.?\/)favicon\.svg"/);
    expect(iconLink).not.toContain('href="/favicon.svg"');
  });
});
