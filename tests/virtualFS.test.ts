import { describe, expect, it } from "vitest";
import { VirtualFS } from "../src/virtualFS";

const FIXTURE_ENTRIES: Record<string, string> = {
  "./content/read.md": "# Home\n\nWelcome to the test portfolio.",
  "./content/projects/alpha/read.md": "# Alpha\n\nFirst sample project.",
  "./content/projects/beta/read.md": "# Beta\n\nSecond sample project.",
  "./content/projects/beta/notes.md": "Architecture notes for beta.",
  "/notes/deep/guide.md":
    "# Deep Guide\n\nNested file without ./content prefix.",
};

describe("VirtualFS (synthetic fixtures)", () => {
  const fs = new VirtualFS(FIXTURE_ENTRIES);

  describe("resolve()", () => {
    it("resolves absolute paths regardless of cwd", () => {
      expect(fs.resolve("/", "/")).toBe("/");
      expect(fs.resolve("/projects/alpha", "/")).toBe("/");
      expect(fs.resolve("/projects/alpha", "/read.md")).toBe("/read.md");
      expect(fs.resolve("/", "/projects/beta/read.md")).toBe(
        "/projects/beta/read.md",
      );
    });

    it("resolves relative paths against cwd", () => {
      expect(fs.resolve("/", "projects")).toBe("/projects");
      expect(fs.resolve("/", "read.md")).toBe("/read.md");
      expect(fs.resolve("/projects", "alpha")).toBe("/projects/alpha");
      expect(fs.resolve("/projects", "alpha/read.md")).toBe(
        "/projects/alpha/read.md",
      );
      expect(fs.resolve("/projects", "")).toBe("/projects");
      expect(fs.resolve("/", "")).toBe("/");
    });

    it("handles current directory (.) segments", () => {
      expect(fs.resolve("/", ".")).toBe("/");
      expect(fs.resolve("/projects", ".")).toBe("/projects");
      expect(fs.resolve("/projects", "./alpha/./read.md")).toBe(
        "/projects/alpha/read.md",
      );
    });

    it("handles parent directory (..) segments", () => {
      expect(fs.resolve("/projects/alpha", "..")).toBe("/projects");
      expect(fs.resolve("/projects/alpha", "../..")).toBe("/");
      expect(fs.resolve("/projects/alpha", "../beta")).toBe("/projects/beta");
      expect(fs.resolve("/projects/alpha", "../beta/./notes.md")).toBe(
        "/projects/beta/notes.md",
      );
    });

    it("clamps parent traversal above root (/)", () => {
      expect(fs.resolve("/", "..")).toBe("/");
      expect(fs.resolve("/", "../../..")).toBe("/");
      expect(fs.resolve("/projects", "../..")).toBe("/");
      expect(fs.resolve("/projects/alpha", "../../../../..")).toBe("/");
      expect(fs.resolve("/projects", "../../../projects/alpha")).toBe(
        "/projects/alpha",
      );
    });

    it("expands tilde (~) and ~/... to root", () => {
      expect(fs.resolve("/projects/alpha", "~")).toBe("/");
      expect(fs.resolve("/projects/alpha", "~/")).toBe("/");
      expect(fs.resolve("/projects/alpha", "~/projects")).toBe("/projects");
      expect(fs.resolve("/projects/alpha", "~/projects/beta")).toBe(
        "/projects/beta",
      );
      expect(fs.resolve("/projects", "~/../projects")).toBe("/projects");
    });

    it("normalizes trailing and duplicate slashes", () => {
      expect(fs.resolve("/", "/projects/")).toBe("/projects");
      expect(fs.resolve("/", "///projects///alpha///")).toBe("/projects/alpha");
      expect(fs.resolve("/projects/", "alpha//read.md/")).toBe(
        "/projects/alpha/read.md",
      );
      expect(fs.resolve("///", "///")).toBe("/");
    });
  });

  describe("parent()", () => {
    it("returns the parent directory and clamps root to /", () => {
      expect(fs.parent("/")).toBe("/");
      expect(fs.parent("/projects")).toBe("/");
      expect(fs.parent("/read.md")).toBe("/");
      expect(fs.parent("/projects/alpha")).toBe("/projects");
      expect(fs.parent("/projects/alpha/read.md")).toBe("/projects/alpha");
    });
  });

  describe("join()", () => {
    it("joins directory and child name without double slashes", () => {
      expect(fs.join("/", "projects")).toBe("/projects");
      expect(fs.join("/", "read.md")).toBe("/read.md");
      expect(fs.join("/projects", "alpha")).toBe("/projects/alpha");
      expect(fs.join("/projects/alpha", "read.md")).toBe(
        "/projects/alpha/read.md",
      );
    });
  });

  describe("isDir() and isFile()", () => {
    it("identifies indexed directories and rejects files or missing paths", () => {
      expect(fs.isDir("/")).toBe(true);
      expect(fs.isDir("/projects")).toBe(true);
      expect(fs.isDir("/projects/alpha")).toBe(true);
      expect(fs.isDir("/projects/beta")).toBe(true);
      expect(fs.isDir("/notes")).toBe(true);
      expect(fs.isDir("/notes/deep")).toBe(true);

      expect(fs.isDir("/read.md")).toBe(false);
      expect(fs.isDir("/projects/alpha/read.md")).toBe(false);
      expect(fs.isDir("/does-not-exist")).toBe(false);
    });

    it("identifies indexed files and rejects directories or missing paths", () => {
      expect(fs.isFile("/read.md")).toBe(true);
      expect(fs.isFile("/projects/alpha/read.md")).toBe(true);
      expect(fs.isFile("/projects/beta/notes.md")).toBe(true);
      expect(fs.isFile("/notes/deep/guide.md")).toBe(true);

      expect(fs.isFile("/")).toBe(false);
      expect(fs.isFile("/projects")).toBe(false);
      expect(fs.isFile("/cv.pdf")).toBe(false);
      expect(fs.isFile("/does-not-exist.md")).toBe(false);
    });
  });

  describe("read()", () => {
    it("returns exact content for existing files", () => {
      expect(fs.read("/read.md")).toBe(
        "# Home\n\nWelcome to the test portfolio.",
      );
      expect(fs.read("/projects/beta/notes.md")).toBe(
        "Architecture notes for beta.",
      );
      expect(fs.read("/notes/deep/guide.md")).toBe(
        "# Deep Guide\n\nNested file without ./content prefix.",
      );
    });

    it("returns undefined for directories and missing files", () => {
      expect(fs.read("/")).toBeUndefined();
      expect(fs.read("/projects")).toBeUndefined();
      expect(fs.read("/missing.md")).toBeUndefined();
    });
  });

  describe("list()", () => {
    it("lists root entries sorted with / suffix on directories", () => {
      expect(fs.list("/")).toEqual(["notes/", "projects/", "read.md"]);
    });

    it("lists nested directories and files sorted with / suffix on directories", () => {
      expect(fs.list("/projects")).toEqual(["alpha/", "beta/"]);
      expect(fs.list("/projects/alpha")).toEqual(["read.md"]);
      expect(fs.list("/projects/beta")).toEqual(["notes.md", "read.md"]);
      expect(fs.list("/notes")).toEqual(["deep/"]);
      expect(fs.list("/notes/deep")).toEqual(["guide.md"]);
    });

    it("normalizes trailing slashes in directory paths", () => {
      expect(fs.list("/projects/")).toEqual(["alpha/", "beta/"]);
      expect(fs.list("/projects///")).toEqual(["alpha/", "beta/"]);
      expect(fs.list("/projects/beta/")).toEqual(["notes.md", "read.md"]);
      expect(fs.list("///")).toEqual(["notes/", "projects/", "read.md"]);
    });

    it("returns a fresh array copy so caller mutations do not affect the index", () => {
      const first = fs.list("/projects");
      first.push("mutated/");
      expect(fs.list("/projects")).toEqual(["alpha/", "beta/"]);
    });

    it("returns an empty list for files or non-existent paths", () => {
      expect(fs.list("/read.md")).toEqual([]);
      expect(fs.list("/nonexistent")).toEqual([]);
      expect(fs.list("/nonexistent/")).toEqual([]);
    });

    it("handles an empty filesystem cleanly", () => {
      const emptyFs = new VirtualFS({});
      expect(emptyFs.isDir("/")).toBe(true);
      expect(emptyFs.list("/")).toEqual([]);
    });
  });
});

describe("VirtualFS (default portfolio content smoke test)", () => {
  const fs = new VirtualFS();

  it("lists ~/ with README.md, archive/, cv-extended.pdf, cv.pdf, and projects/", () => {
    expect(fs.list("/")).toEqual([
      "README.md",
      "archive/",
      "cv-extended.pdf",
      "cv.pdf",
      "projects/",
    ]);
  });

  it("exposes /README.md aliasing /read.md and virtual /cv.pdf and /cv-extended.pdf", () => {
    expect(fs.isFile("/read.md")).toBe(true);
    expect(fs.isFile("/README.md")).toBe(true);
    const readme = fs.read("/read.md");
    expect(typeof readme).toBe("string");
    expect(readme?.trim().length).toBeGreaterThan(0);
    expect(fs.read("/README.md")).toBe(readme);

    expect(fs.isFile("/cv.pdf")).toBe(true);
    expect(fs.isDir("/cv.pdf")).toBe(false);
    expect(fs.isFile("/cv-extended.pdf")).toBe(true);
    expect(fs.isDir("/cv-extended.pdf")).toBe(false);
  });

  it("discovers only the 5 featured projects under /projects", () => {
    expect(fs.isDir("/projects")).toBe(true);
    const projects = fs.list("/projects");
    expect(projects).toEqual([
      "ai-agent/",
      "ai-chat/",
      "diplom-web-api/",
      "eco-instagram/",
      "skin-cancer-detection/",
    ]);
    expect(fs.list("/projects/")).toEqual(projects);

    for (const entry of projects) {
      expect(entry.endsWith("/")).toBe(true);
      const slug = entry.slice(0, -1);
      const readmePath = `/projects/${slug}/read.md`;
      expect(fs.isFile(readmePath)).toBe(true);
      expect(fs.read(readmePath)?.trim().length).toBeGreaterThan(0);
    }

    expect(fs.read("/projects/ai-agent/read.md")).toMatch(
      /^# AI-Agent — Local Coding Agent\b/,
    );
  });

  it("discovers the 6 archived builds and 3 early roots under /archive", () => {
    expect(fs.isDir("/archive")).toBe(true);
    expect(fs.list("/archive")).toEqual([
      "diplom-website/",
      "early-roots/",
      "help-veteranam/",
      "language-of-programming/",
      "pd280-manager-studio/",
      "quote-craft/",
      "web-api-for-hikka/",
    ]);

    expect(fs.isDir("/archive/early-roots")).toBe(true);
    expect(fs.list("/archive/early-roots")).toEqual([
      "artificial-life/",
      "country-game/",
      "tropico-console/",
    ]);

    for (const slug of [
      "diplom-website",
      "help-veteranam",
      "language-of-programming",
      "pd280-manager-studio",
      "quote-craft",
      "web-api-for-hikka",
    ]) {
      const readmePath = `/archive/${slug}/read.md`;
      expect(fs.isFile(readmePath)).toBe(true);
      expect(fs.read(readmePath)?.trim().length).toBeGreaterThan(0);
    }

    for (const slug of ["artificial-life", "country-game", "tropico-console"]) {
      const readmePath = `/archive/early-roots/${slug}/read.md`;
      expect(fs.isFile(readmePath)).toBe(true);
      expect(fs.read(readmePath)?.trim().length).toBeGreaterThan(0);
    }

    expect(fs.read("/archive/quote-craft/read.md")).not.toContain(
      "quote-craft-omega.vercel.app",
    );
  });
});
