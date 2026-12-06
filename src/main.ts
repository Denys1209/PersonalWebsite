import "./styles/uiElements/toggle.css";
import "./styles/style.css";
import "./styles/uiElements/views/terminalView/terminal.css";
import "./styles/uiElements/views/normalView/breadcrumbs.css";


import { marked } from "marked";
import App from "./app";


let mermaidPromise: Promise<typeof import("mermaid")["default"]> | null = null;

function getMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        theme: "default",
        securityLevel: "loose",
      });
      return mermaid;
    });
  }
  return mermaidPromise;
}

// Configure marked to intercept mermaid code blocks and turn them into <div class="mermaid">
const renderer = new marked.Renderer();

renderer.code = ({ text, lang }) => {
  if (lang === "mermaid") {
    // Mermaid requires the raw source text inside a container with class="mermaid"
    return `<div class="mermaid">${text}</div>`;
  }
  // Fallback for regular code blocks
  return `<pre><code class="language-${lang}">${text}</code></pre>`;
};

marked.use({ renderer });


export async function renderMarkdown(markdown: string): Promise<HTMLElement> {
  const el = document.createElement("div");
  el.className = "markdown";
  el.innerHTML = await marked.parse(markdown);
  const mermaidNodes = el.querySelectorAll<HTMLElement>(".mermaid");
  if (mermaidNodes.length > 0) {
    void getMermaid()
      .then((mermaid) => mermaid.run({ nodes: mermaidNodes }))
      .catch((err) => console.error("Failed to render mermaid diagram:", err));
  }
  return el;
}


const body = document.getElementById("app");

const app = new App(body!);

app.start();

