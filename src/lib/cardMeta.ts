export interface CardMeta {
  title: string;
  summary: string;
  lines: number;
}

function normalizeSlug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*~]/g, "")
    .replace(/(^|[^\w])_{1,3}(?=\S)(.+?)(?<=\S)_{1,3}(?=$|[^\w])/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

export function cleanCardTitle(
  rawTitle: string,
  slug: string,
  overrideTitle?: string,
): string {
  if (overrideTitle) return overrideTitle;

  const slugNorm = normalizeSlug(slug);
  let cleaned = rawTitle.trim();

  // Strip redundant trailing parenthetical slug, e.g. "Anytour Web API (DiplomWebApi)"
  const parenMatch = cleaned.match(/\s*\(([^)]+)\)\s*$/);
  if (parenMatch && normalizeSlug(parenMatch[1]) === slugNorm) {
    cleaned = cleaned.slice(0, parenMatch.index).trim();
  }

  // Strip redundant leading slug prefix, e.g. "lang — Custom Lisp Language..."
  const prefixMatch = cleaned.match(/^([^\s—–:-]+)\s*[—–:-]\s+(.+)$/);
  if (prefixMatch && normalizeSlug(prefixMatch[1]) === slugNorm) {
    cleaned = prefixMatch[2].trim();
  }

  return cleaned || slug;
}

export function truncateAtWord(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const slice = text.slice(0, maxChars);
  const lastPeriod = slice.lastIndexOf(". ");
  if (lastPeriod >= maxChars * 0.55) {
    return slice.slice(0, lastPeriod + 1);
  }
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > maxChars * 0.5 ? slice.slice(0, lastSpace) : slice;
  return cut.replace(/[\s,;:\-—–(]+$/, "") + "…";
}

export function extractCardMeta(
  markdown: string | undefined,
  fallback: string,
  maxSummaryChars: number,
  overrideTitle?: string,
): CardMeta {
  if (!markdown) {
    return {
      title: overrideTitle ?? fallback,
      summary: "Open directory to explore.",
      lines: 0,
    };
  }

  const rawLines = markdown.split(/\r?\n/);
  let title = fallback;
  let summary = "";
  let inCodeFence = false;

  for (const rawLine of rawLines) {
    const line = rawLine.trim();
    if (line.startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence || !line) continue;
    if (line.startsWith("<!--") || line.startsWith("---")) continue;

    if (title === fallback && line.startsWith("# ")) {
      const parsed = stripInlineMarkdown(line.slice(2));
      if (parsed) title = parsed;
      continue;
    }

    if (
      !summary &&
      !line.startsWith("#") &&
      !line.startsWith("!") &&
      !line.startsWith("[!") &&
      !line.startsWith("|") &&
      !line.startsWith(">") &&
      !line.startsWith("<")
    ) {
      const parsed = stripInlineMarkdown(line);
      if (parsed.length > 20) {
        summary = parsed;
      }
    }

    if (title !== fallback && summary) break;
  }

  return {
    title: cleanCardTitle(title, fallback, overrideTitle),
    summary: truncateAtWord(
      summary || "View project documentation and architecture.",
      maxSummaryChars,
    ),
    lines: rawLines.length,
  };
}
