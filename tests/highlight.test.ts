import { describe, expect, it } from "vitest";
import { escapeHtml, highlightCode } from "../src/lib/highlight";

describe("escapeHtml()", () => {
  it("escapes HTML special characters &, <, >, and double quotes", () => {
    expect(escapeHtml(`<a href="x">a & b</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;a &amp; b&lt;/a&gt;",
    );
  });

  it("returns plain text unchanged", () => {
    expect(escapeHtml("hello world 123")).toBe("hello world 123");
  });
});

describe("highlightCode()", () => {
  it("returns plain text languages untouched without span wrappers", () => {
    const raw = escapeHtml("const git = 42; // comment");
    for (const lang of ["text", "plaintext", "txt", "ascii"]) {
      expect(highlightCode(raw, lang)).toBe(raw);
    }
  });

  it("returns plain escaped text with zero tok-* spans when lang is empty", () => {
    const out = highlightCode("in this for while", "");
    expect(out).toBe("in this for while");
    expect(out).not.toContain('<span class="tok-');
  });

  it("highlights shell commands, keywords, comments, strings, and numbers", () => {
    const src = escapeHtml(
      '# install deps\ngit clone "https://example.com/repo.git"\nif true; then npm run build; fi\necho 42',
    );
    const out = highlightCode(src, "bash");

    expect(out).toContain('<span class="tok-comment"># install deps</span>');
    expect(out).toContain('<span class="tok-cmd">git</span>');
    expect(out).toContain('<span class="tok-cmd">npm</span>');
    expect(out).toContain('<span class="tok-cmd">echo</span>');
    expect(out).toContain('<span class="tok-keyword">if</span>');
    expect(out).toContain('<span class="tok-keyword">true</span>');
    expect(out).toContain('<span class="tok-keyword">then</span>');
    expect(out).toContain('<span class="tok-keyword">fi</span>');
    expect(out).toContain(
      '<span class="tok-string">&quot;https://example.com/repo.git&quot;</span>',
    );
    expect(out).toContain('<span class="tok-number">42</span>');
  });

  it("distinguishes JSON object keys (.tok-key) from string values (.tok-string)", () => {
    const src = escapeHtml(
      '{\n  // comment\n  "name": "portfolio",\n  "count": -3.5e2,\n  "active": true,\n  "extra": null\n}',
    );
    const out = highlightCode(src, "jsonc");

    expect(out).toContain('<span class="tok-comment">// comment</span>');
    expect(out).toContain('<span class="tok-key">&quot;name&quot;</span>');
    expect(out).toContain(
      '<span class="tok-string">&quot;portfolio&quot;</span>',
    );
    expect(out).toContain('<span class="tok-key">&quot;count&quot;</span>');
    expect(out).toContain('<span class="tok-number">-3.5e2</span>');
    expect(out).toContain('<span class="tok-keyword">true</span>');
    expect(out).toContain('<span class="tok-keyword">null</span>');
  });

  it("highlights Lisp ; comments without breaking on HTML entities like &lt;=", () => {
    const src = escapeHtml(
      "(defun fact (n) ; compute factorial\n  (if (<= n 1) 1 (* n (fact (- n 1)))))",
    );
    const out = highlightCode(src, "lisp");

    expect(out).toContain('<span class="tok-keyword">defun</span>');
    expect(out).toContain(
      '<span class="tok-comment">; compute factorial</span>',
    );
    // &lt;= must remain intact and NOT be treated as a `;` comment
    expect(out).toContain('(&lt;= n <span class="tok-number">1</span>)');
    expect(out).not.toContain('<span class="tok-comment">;=');
  });

  it("does not produce false highlights on hyphenated tokens (-of-) or dotted names (.git)", () => {
    const hyphenSrc = escapeHtml("out-of-the-box my-return-value");
    const hyphenOut = highlightCode(hyphenSrc, "ts");
    expect(hyphenOut).toBe(hyphenSrc);
    expect(hyphenOut).not.toContain("tok-keyword");

    const dotSrc = escapeHtml("repo.git config.return foo.npm");
    const dotOut = highlightCode(dotSrc, "bash");
    expect(dotOut).toBe(dotSrc);
    expect(dotOut).not.toContain("tok-cmd");
    expect(dotOut).not.toContain("tok-keyword");
  });

  it("highlights general code languages with keywords, strings, comments, and hex/float numbers", () => {
    const src = escapeHtml(
      "/* header */\nconst mask = 0xFF; // hex\nreturn 'ok';",
    );
    const out = highlightCode(src, "ts");

    expect(out).toContain('<span class="tok-comment">/* header */</span>');
    expect(out).toContain('<span class="tok-keyword">const</span>');
    expect(out).toContain('<span class="tok-number">0xFF</span>');
    expect(out).toContain('<span class="tok-comment">// hex</span>');
    expect(out).toContain('<span class="tok-keyword">return</span>');
    expect(out).toContain("<span class=\"tok-string\">'ok'</span>");
  });
});
