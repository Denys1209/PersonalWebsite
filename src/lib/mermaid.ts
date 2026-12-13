import { wireZoomableMermaid } from "./lightbox";

let mermaidPromise: Promise<typeof import("mermaid")["default"]> | null = null;

export const MERMAID_THEME_VARIABLES = {
  darkMode: true,
  background: "#0d1117",
  primaryColor: "#161b22",
  primaryTextColor: "#e6edf3",
  primaryBorderColor: "#3fb950",
  secondaryColor: "#12171f",
  secondaryBorderColor: "#58a6ff",
  tertiaryColor: "#1c222d",
  lineColor: "#8b949e",
  clusterBkg: "#12171f",
  clusterBorder: "#30363d",
  edgeLabelBackground: "#0d1117",
  fontFamily: '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace',
} as const;

function readCssToken(
  styles: CSSStyleDeclaration | null,
  token: string,
  fallback: string,
): string {
  const value = styles?.getPropertyValue(token).trim();
  return value || fallback;
}

function getMermaidThemeVariables() {
  const styles =
    typeof document !== "undefined" && typeof getComputedStyle === "function"
      ? getComputedStyle(document.documentElement)
      : null;

  return {
    darkMode: MERMAID_THEME_VARIABLES.darkMode,
    background: readCssToken(
      styles,
      "--bg-canvas",
      MERMAID_THEME_VARIABLES.background,
    ),
    primaryColor: readCssToken(
      styles,
      "--bg-elevated",
      MERMAID_THEME_VARIABLES.primaryColor,
    ),
    primaryTextColor: readCssToken(
      styles,
      "--text-primary",
      MERMAID_THEME_VARIABLES.primaryTextColor,
    ),
    primaryBorderColor: readCssToken(
      styles,
      "--border-accent",
      MERMAID_THEME_VARIABLES.primaryBorderColor,
    ),
    secondaryColor: readCssToken(
      styles,
      "--bg-panel",
      MERMAID_THEME_VARIABLES.secondaryColor,
    ),
    secondaryBorderColor: readCssToken(
      styles,
      "--term-blue",
      MERMAID_THEME_VARIABLES.secondaryBorderColor,
    ),
    tertiaryColor: readCssToken(
      styles,
      "--bg-hover",
      MERMAID_THEME_VARIABLES.tertiaryColor,
    ),
    lineColor: readCssToken(
      styles,
      "--text-secondary",
      MERMAID_THEME_VARIABLES.lineColor,
    ),
    clusterBkg: readCssToken(
      styles,
      "--bg-panel",
      MERMAID_THEME_VARIABLES.clusterBkg,
    ),
    clusterBorder: readCssToken(
      styles,
      "--border-strong",
      MERMAID_THEME_VARIABLES.clusterBorder,
    ),
    edgeLabelBackground: readCssToken(
      styles,
      "--bg-canvas",
      MERMAID_THEME_VARIABLES.edgeLabelBackground,
    ),
    fontFamily: readCssToken(
      styles,
      "--font-mono",
      MERMAID_THEME_VARIABLES.fontFamily,
    ),
  };
}

export function getMermaid(): Promise<typeof import("mermaid")["default"]> {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid")
      .then((m) => {
        m.default.initialize({
          startOnLoad: false,
          theme: "base",
          securityLevel: "strict",
          flowchart: {
            useMaxWidth: true,
          },
          themeVariables: getMermaidThemeVariables(),
        });
        return m.default;
      })
      .catch((err) => {
        mermaidPromise = null;
        throw err;
      });
  }
  return mermaidPromise;
}

function normalizeMermaidSvg(svg: SVGSVGElement): void {
  const existingViewBox = svg.getAttribute("viewBox");
  const rawWidth = Number.parseFloat(svg.getAttribute("width") ?? "");
  const rawHeight = Number.parseFloat(svg.getAttribute("height") ?? "");

  if (
    !existingViewBox &&
    Number.isFinite(rawWidth) &&
    rawWidth > 0 &&
    Number.isFinite(rawHeight) &&
    rawHeight > 0
  ) {
    svg.setAttribute("viewBox", `0 0 ${rawWidth} ${rawHeight}`);
  }

  let naturalWidth: number | null = null;
  const viewBox = svg.getAttribute("viewBox");
  if (viewBox) {
    const parts = viewBox
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (parts.length === 4 && Number.isFinite(parts[2]) && parts[2] > 0) {
      naturalWidth = parts[2];
    }
  } else if (Number.isFinite(rawWidth) && rawWidth > 0) {
    naturalWidth = rawWidth;
  }

  svg.setAttribute("width", "100%");
  svg.removeAttribute("height");
  svg.style.width = "100%";
  svg.style.height = "auto";
  svg.style.maxWidth =
    naturalWidth !== null ? `min(100%, ${Math.round(naturalWidth)}px)` : "100%";
}

export async function renderMermaid(container: HTMLElement): Promise<void> {
  if (!container.isConnected) return;
  const nodes = container.querySelectorAll<HTMLElement>(".mermaid");
  if (nodes.length === 0) return;

  try {
    const mermaid = await getMermaid();
    if (!container.isConnected) return;
    await mermaid.run({ nodes });

    for (const node of Array.from(nodes)) {
      const svg = node.querySelector<SVGSVGElement>("svg");
      if (!svg) continue;
      normalizeMermaidSvg(svg);
      wireZoomableMermaid(node);
    }
  } catch (err) {
    console.error("Failed to render Mermaid diagram:", err);
  }
}
