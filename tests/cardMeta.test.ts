import { describe, expect, it } from "vitest";
import {
  cleanCardTitle,
  extractCardMeta,
  stripInlineMarkdown,
  truncateAtWord,
} from "../src/lib/cardMeta";

describe("stripInlineMarkdown()", () => {
  it("strips images, unwraps links, removes formatting tokens, and collapses whitespace", () => {
    const input =
      "  ![badge](https://img.shields.io/a)  **Bold** _italic_ `code` ~~old~~ [Docs](https://example.com)  ";
    expect(stripInlineMarkdown(input)).toBe("Bold italic code old Docs");
  });

  it("handles plain text without modification beyond trimming", () => {
    expect(stripInlineMarkdown("  Clean summary text.  ")).toBe(
      "Clean summary text.",
    );
  });

  it("preserves snake_case identifiers while stripping standalone _emphasis_", () => {
    expect(
      stripInlineMarkdown("improves train_loss and api_key with _emphasis_"),
    ).toBe("improves train_loss and api_key with emphasis");
  });
});

describe("cleanCardTitle()", () => {
  it("returns overrideTitle immediately when provided", () => {
    expect(
      cleanCardTitle("Ignored Title (slug)", "slug", "Custom Override"),
    ).toBe("Custom Override");
  });

  it("strips redundant trailing parenthetical matching the slug", () => {
    expect(
      cleanCardTitle("Anytour Web API (DiplomWebApi)", "diplom-web-api"),
    ).toBe("Anytour Web API");
  });

  it("keeps trailing parenthetical when it does not match the slug", () => {
    expect(cleanCardTitle("AI Agent (CLI Tool)", "ai-agent")).toBe(
      "AI Agent (CLI Tool)",
    );
  });

  it("strips redundant leading slug prefix with dash, em-dash, or colon", () => {
    expect(cleanCardTitle("lang — Custom Lisp Language", "lang")).toBe(
      "Custom Lisp Language",
    );
    expect(cleanCardTitle("QuoteCraft: Daily Quotes App", "quote-craft")).toBe(
      "Daily Quotes App",
    );
    expect(cleanCardTitle("AIChat - Realtime Assistant", "ai-chat")).toBe(
      "Realtime Assistant",
    );
    expect(cleanCardTitle("Other - Realtime Assistant", "ai-chat")).toBe(
      "Other - Realtime Assistant",
    );
  });

  it("falls back to slug when cleaned title is empty", () => {
    expect(cleanCardTitle("   ", "fallback-slug")).toBe("fallback-slug");
  });
});

describe("truncateAtWord()", () => {
  it("returns text unchanged when within maxChars", () => {
    expect(truncateAtWord("Short text.", 50)).toBe("Short text.");
  });

  it("prefers cutting cleanly at a sentence boundary when >= 55% of maxChars", () => {
    const text =
      "First sentence ends cleanly here. Second sentence pushes the string past the limit.";
    expect(truncateAtWord(text, 55)).toBe("First sentence ends cleanly here.");
  });

  it("cuts at word boundary with ellipsis and trims trailing punctuation", () => {
    const text =
      "A fast, lightweight, zero-dependency portfolio built with Vite and TypeScript";
    const result = truncateAtWord(text, 35);
    expect(result.endsWith("…")).toBe(true);
    expect(result.length).toBeLessThanOrEqual(36);
    expect(result).not.toMatch(/[\s,;:\-—–(]…$/);
  });

  it("hard-slices a single token longer than maxChars", () => {
    const result = truncateAtWord("supercalifragilisticexpialidocious", 10);
    expect(result).toBe("supercalif…");
  });
});

describe("extractCardMeta()", () => {
  it("returns default metadata when markdown is undefined", () => {
    expect(extractCardMeta(undefined, "my-project", 120)).toEqual({
      title: "my-project",
      summary: "Open directory to explore.",
      lines: 0,
    });

    expect(
      extractCardMeta(undefined, "my-project", 120, "Override Title"),
    ).toEqual({
      title: "Override Title",
      summary: "Open directory to explore.",
      lines: 0,
    });
  });

  it("extracts title, first qualifying paragraph, and line count while skipping non-prose blocks", () => {
    const md = [
      "<!-- hidden comment -->",
      "---",
      "# **AI Chat** (`ai-chat`)",
      "",
      "[![CI](https://example.com/ci.svg)](https://example.com)",
      "![Screenshot](projects/ai-chat/ui.png)",
      "> A quoted callout that should be skipped.",
      "| Col A | Col B |",
      "<div>raw html</div>",
      "```ts",
      "# Not a heading inside code fence",
      "This long line inside a code fence must never become the card summary.",
      "```",
      "Too short.",
      "",
      "## Overview",
      "A **real-time** conversational assistant built with [TypeScript](https://typescriptlang.org) and streaming responses.",
      "",
      "Second paragraph should not be picked.",
    ].join("\r\n");

    const meta = extractCardMeta(md, "ai-chat", 140);
    expect(meta.title).toBe("AI Chat");
    expect(meta.summary).toBe(
      "A real-time conversational assistant built with TypeScript and streaming responses.",
    );
    expect(meta.lines).toBe(19);
  });

  it("uses fallback summary when no paragraph exceeds 20 characters", () => {
    const md = "# Tiny Repo\n\nShort line.\n";
    const meta = extractCardMeta(md, "tiny-repo", 100);
    expect(meta.title).toBe("Tiny Repo");
    expect(meta.summary).toBe("View project documentation and architecture.");
    expect(meta.lines).toBe(4);
  });

  it("applies overrideTitle when passed", () => {
    const md =
      "# Original Heading\n\nThis is a sufficiently long summary sentence for testing.";
    const meta = extractCardMeta(md, "orig", 100, "Display Name");
    expect(meta.title).toBe("Display Name");
    expect(meta.summary).toBe(
      "This is a sufficiently long summary sentence for testing.",
    );
  });
});
