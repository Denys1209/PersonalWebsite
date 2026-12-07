export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const KEYWORD_PATTERN =
  "(?<![-\\w.])(?:const|let|var|fn|func|function|def|defn|class|struct|enum|impl|trait|pub|public|private|protected|static|readonly|async|await|return|if|else|elif|match|switch|case|for|while|loop|in|of|break|continue|import|from|export|default|using|namespace|new|try|catch|finally|throw|true|false|null|None|True|False|self|this|mut|ref|type|interface|extends|implements|lambda|cond|define|progn|setq|defun|let\\*)(?![-\\w])";

const CMD_PATTERN =
  "(?<![-\\w.])(?:cd|git|pip|python|python3|npm|npx|yarn|pnpm|cargo|rustc|dotnet|docker|flutter|mkdir|rm|cp|mv|ls|cat|echo|curl|sudo|uv)(?![-\\w])";

const SHELL_KEYWORD_PATTERN =
  "(?<![-\\w.])(?:if|then|else|elif|fi|for|while|do|done|case|esac|export|return|true|false)(?![-\\w])";

const LISP_LANGS = new Set(["lisp", "scheme", "clojure", "elisp", "racket"]);
const SHELL_LANGS = new Set([
  "bash",
  "sh",
  "shell",
  "zsh",
  "console",
  "powershell",
  "pwsh",
  "cmd",
]);
const JSON_LANGS = new Set(["json", "jsonc"]);
const PLAIN_LANGS = new Set(["", "text", "plaintext", "txt", "ascii"]);

const CODE_TOKEN_RE = new RegExp(
  [
    "(\\/\\*[\\s\\S]*?\\*\\/|(?<![:/])\\/\\/[^\\n]*|(?:^|(?<=[\\s(\\[{]))#[^\\n]*)",
    "(&quot;(?:\\\\.|(?!&quot;)[^\\\\\\n])*&quot;|'(?:\\\\.|[^'\\\\\\n])*')",
    `(${CMD_PATTERN})`,
    `(${KEYWORD_PATTERN})`,
    "((?<![-\\w.])(?:0x[0-9a-fA-F]+|\\d+(?:\\.\\d+)?)(?![-\\w]))",
  ].join("|"),
  "gm",
);

const SHELL_TOKEN_RE = new RegExp(
  [
    "((?:^|(?<=[\\s(\\[{]))#[^\\n]*)",
    "(&quot;(?:\\\\.|(?!&quot;)[^\\\\\\n])*&quot;|'(?:\\\\.|[^'\\\\\\n])*')",
    `(${CMD_PATTERN})`,
    `(${SHELL_KEYWORD_PATTERN})`,
    "((?<![-\\w.])(?:0x[0-9a-fA-F]+|\\d+(?:\\.\\d+)?)(?![-\\w]))",
  ].join("|"),
  "gm",
);

const JSON_TOKEN_RE = new RegExp(
  [
    "(\\/\\*[\\s\\S]*?\\*\\/|(?<![:/])\\/\\/[^\\n]*)",
    "(&quot;(?:\\\\.|(?!&quot;)[^\\\\\\n])*&quot;)(?=\\s*:)",
    "(&quot;(?:\\\\.|(?!&quot;)[^\\\\\\n])*&quot;)",
    "((?<![-\\w.])(?:true|false|null)(?![-\\w]))",
    "((?<![-\\w.])(?:-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)(?![-\\w]))",
  ].join("|"),
  "gm",
);

const LISP_TOKEN_RE = new RegExp(
  [
    "(&quot;(?:\\\\.|(?!&quot;)[^\\\\\\n])*&quot;)",
    "&(?:amp|lt|gt|quot);",
    "(;[^\\n]*)",
    `(${KEYWORD_PATTERN})`,
    "((?<![-\\w.])(?:0x[0-9a-fA-F]+|\\d+(?:\\.\\d+)?)(?![-\\w]))",
  ].join("|"),
  "gm",
);

export function highlightCode(escaped: string, lang: string): string {
  if (PLAIN_LANGS.has(lang)) return escaped;
  if (JSON_LANGS.has(lang)) {
    JSON_TOKEN_RE.lastIndex = 0;
    return escaped.replace(
      JSON_TOKEN_RE,
      (match, comment, key, str, keyword, num) => {
        if (comment) return `<span class="tok-comment">${comment}</span>`;
        if (key) return `<span class="tok-key">${key}</span>`;
        if (str) return `<span class="tok-string">${str}</span>`;
        if (keyword) return `<span class="tok-keyword">${keyword}</span>`;
        if (num) return `<span class="tok-number">${num}</span>`;
        return match;
      },
    );
  }
  if (SHELL_LANGS.has(lang)) {
    SHELL_TOKEN_RE.lastIndex = 0;
    return escaped.replace(
      SHELL_TOKEN_RE,
      (match, comment, str, cmd, keyword, num) => {
        if (comment) return `<span class="tok-comment">${comment}</span>`;
        if (str) return `<span class="tok-string">${str}</span>`;
        if (cmd) return `<span class="tok-cmd">${cmd}</span>`;
        if (keyword) return `<span class="tok-keyword">${keyword}</span>`;
        if (num) return `<span class="tok-number">${num}</span>`;
        return match;
      },
    );
  }
  if (LISP_LANGS.has(lang)) {
    LISP_TOKEN_RE.lastIndex = 0;
    return escaped.replace(
      LISP_TOKEN_RE,
      (match, str, comment, keyword, num) => {
        if (str) return `<span class="tok-string">${str}</span>`;
        if (comment) return `<span class="tok-comment">${comment}</span>`;
        if (keyword) return `<span class="tok-keyword">${keyword}</span>`;
        if (num) return `<span class="tok-number">${num}</span>`;
        return match;
      },
    );
  }
  CODE_TOKEN_RE.lastIndex = 0;
  return escaped.replace(
    CODE_TOKEN_RE,
    (match, comment, str, cmd, keyword, num) => {
      if (comment) return `<span class="tok-comment">${comment}</span>`;
      if (str) return `<span class="tok-string">${str}</span>`;
      if (cmd) return `<span class="tok-cmd">${cmd}</span>`;
      if (keyword) return `<span class="tok-keyword">${keyword}</span>`;
      if (num) return `<span class="tok-number">${num}</span>`;
      return match;
    },
  );
}
