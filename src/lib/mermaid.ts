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

const MERMAID_CONFIG = {
  startOnLoad: false,
  theme: "base" as const,
  securityLevel: "strict" as const,
  flowchart: {
    useMaxWidth: false,
  },
  themeVariables: MERMAID_THEME_VARIABLES,
};

export function getMermaid(): Promise<typeof import("mermaid")["default"]> {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid")
      .then((m) => {
        m.default.initialize(MERMAID_CONFIG);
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

  const mermaid = await getMermaid();
  if (!container.isConnected) return;

  try {
    await mermaid.run({ nodes });
  } catch (err) {
    console.error("Failed to render Mermaid diagram:", err);
  }
}
