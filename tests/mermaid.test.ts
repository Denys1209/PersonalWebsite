// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { destroyLightbox } from "../src/lib/lightbox";

const mockInitialize = vi.fn();
const mockRun = vi.fn();

vi.mock("mermaid", () => ({
  default: {
    initialize: mockInitialize,
    run: mockRun,
  },
}));

describe("renderMermaid()", () => {
  afterEach(() => {
    destroyLightbox();
    document.body.innerHTML = "";
    mockInitialize.mockReset();
    mockRun.mockReset();
    vi.restoreAllMocks();
  });

  it("returns early when container is disconnected or contains no .mermaid nodes", async () => {
    const { renderMermaid } = await import("../src/lib/mermaid");

    const detached = document.createElement("div");
    detached.innerHTML = '<div class="mermaid">graph TD; A-->B;</div>';
    await renderMermaid(detached);
    expect(mockRun).not.toHaveBeenCalled();

    const connectedEmpty = document.createElement("div");
    document.body.append(connectedEmpty);
    await renderMermaid(connectedEmpty);
    expect(mockRun).not.toHaveBeenCalled();
  });

  it("normalizes rendered Mermaid SVGs (viewBox, responsive sizing, maxWidth) and wires zoom button", async () => {
    const { renderMermaid } = await import("../src/lib/mermaid");
    const svgNs = "http://www.w3.org/2000/svg";

    mockRun.mockImplementation(
      async ({ nodes }: { nodes: NodeListOf<HTMLElement> }) => {
        const list = Array.from(nodes);

        // Node 0: no viewBox, explicit numeric width & height
        const svg0 = document.createElementNS(svgNs, "svg");
        svg0.id = "m-0";
        svg0.setAttribute("width", "640");
        svg0.setAttribute("height", "320");
        list[0].replaceChildren(svg0);

        // Node 1: existing viewBox with decimal width
        const svg1 = document.createElementNS(svgNs, "svg");
        svg1.id = "m-1";
        svg1.setAttribute("viewBox", "0 0 812.6 240");
        svg1.setAttribute("width", "812.6");
        svg1.setAttribute("height", "240");
        list[1].replaceChildren(svg1);

        // Node 2: no viewBox and no width attribute
        const svg2 = document.createElementNS(svgNs, "svg");
        svg2.id = "m-2";
        list[2].replaceChildren(svg2);
      },
    );

    const container = document.createElement("div");
    container.className = "markdown";
    container.innerHTML = [
      "<h2>System Architecture</h2>",
      '<div class="mermaid">graph TD; A-->B;</div>',
      '<div class="mermaid">graph LR; C-->D;</div>',
      '<div class="mermaid">graph LR; E-->F;</div>',
    ].join("");
    document.body.append(container);

    await renderMermaid(container);

    expect(mockRun).toHaveBeenCalledTimes(1);

    const svgs = Array.from(container.querySelectorAll<SVGSVGElement>("svg"));
    expect(svgs).toHaveLength(3);

    expect(svgs[0].getAttribute("viewBox")).toBe("0 0 640 320");
    expect(svgs[0].getAttribute("width")).toBe("100%");
    expect(svgs[0].hasAttribute("height")).toBe(false);
    expect(svgs[0].style.width).toBe("100%");
    expect(svgs[0].style.height).toBe("auto");
    expect(svgs[0].style.maxWidth).toBe("min(100%, 640px)");

    expect(svgs[1].getAttribute("viewBox")).toBe("0 0 812.6 240");
    expect(svgs[1].style.maxWidth).toBe("min(100%, 813px)");

    expect(svgs[2].hasAttribute("viewBox")).toBe(false);
    expect(svgs[2].style.maxWidth).toBe("100%");

    const zoomBtns = container.querySelectorAll("button.tui-mermaid-zoom-btn");
    expect(zoomBtns).toHaveLength(3);
  });

  it("logs an error and resolves cleanly when mermaid.run() rejects", async () => {
    const { renderMermaid } = await import("../src/lib/mermaid");
    const boom = new Error("Syntax error in diagram");
    mockRun.mockRejectedValueOnce(boom);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const container = document.createElement("div");
    container.innerHTML = '<div class="mermaid">invalid syntax</div>';
    document.body.append(container);

    await expect(renderMermaid(container)).resolves.toBeUndefined();
    expect(errorSpy).toHaveBeenCalledWith(
      "Failed to render Mermaid diagram:",
      boom,
    );
  });
});
