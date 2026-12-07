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
            useMaxWidth: false,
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

export async function renderMermaid(container: HTMLElement): Promise<void> {
  if (!container.isConnected) return;
  const nodes = container.querySelectorAll<HTMLElement>(".mermaid");
  if (nodes.length === 0) return;

  try {
    const mermaid = await getMermaid();
    if (!container.isConnected) return;
    await mermaid.run({ nodes });
  } catch (err) {
    console.error("Failed to render Mermaid diagram:", err);
  }
}
