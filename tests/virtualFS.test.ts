import { describe, expect, it } from "vitest";
import { VirtualFS } from "../src/virtualFS";

const EXPECTED_PROJECTS = [
  "ai-agent",
  "ai-chat",
  "diplom-web-api",
  "diplom-website",
  "eco-instagram",
  "quote-craft",
  "skin-cancer-detection",
  "web-api-for-hikka",
];

describe("VirtualFS", () => {
  const fs = new VirtualFS();

  describe("resolve()", () => {
    it("resolves absolute paths regardless of cwd", () => {
      expect(fs.resolve("/", "/")).toBe("/");
      expect(fs.resolve("/projects/ai-agent", "/")).toBe("/");
      expect(fs.resolve("/projects/ai-agent", "/read.md")).toBe("/read.md");
      expect(fs.resolve("/", "/projects/ai-chat/read.md")).toBe(
        "/projects/ai-chat/read.md",
      );
    });

    it("resolves relative paths against cwd", () => {
      expect(fs.resolve("/", "projects")).toBe("/projects");
      expect(fs.resolve("/", "read.md")).toBe("/read.md");
      expect(fs.resolve("/projects", "ai-agent")).toBe("/projects/ai-agent");
      expect(fs.resolve("/projects", "ai-agent/read.md")).toBe(
        "/projects/ai-agent/read.md",
      );
      expect(fs.resolve("/projects", "")).toBe("/projects");
      expect(fs.resolve("/", "")).toBe("/");
    });

    it("handles current directory (.) segments", () => {
      expect(fs.resolve("/", ".")).toBe("/");
      expect(fs.resolve("/projects", ".")).toBe("/projects");
      expect(fs.resolve("/projects", "./ai-agent/./read.md")).toBe(
        "/projects/ai-agent/read.md",
      );
    });

    it("handles parent directory (..) segments", () => {
      expect(fs.resolve("/projects/ai-agent", "..")).toBe("/projects");
      expect(fs.resolve("/projects/ai-agent", "../..")).toBe("/");
      expect(fs.resolve("/projects/ai-agent", "../ai-chat")).toBe(
        "/projects/ai-chat",
      );
      expect(fs.resolve("/projects/ai-agent", "../ai-chat/./read.md")).toBe(
        "/projects/ai-chat/read.md",
      );
    });

    it("clamps parent traversal above root (/)", () => {
      expect(fs.resolve("/", "..")).toBe("/");
      expect(fs.resolve("/", "../../..")).toBe("/");
      expect(fs.resolve("/projects", "../..")).toBe("/");
      expect(fs.resolve("/projects/ai-agent", "../../../../..")).toBe("/");
      expect(fs.resolve("/projects", "../../../projects/ai-agent")).toBe(
        "/projects/ai-agent",
      );
    });

    it("expands tilde (~) and ~/... to root", () => {
      expect(fs.resolve("/projects/ai-agent", "~")).toBe("/");
      expect(fs.resolve("/projects/ai-agent", "~/")).toBe("/");
      expect(fs.resolve("/projects/ai-agent", "~/projects")).toBe("/projects");
      expect(fs.resolve("/projects/ai-agent", "~/projects/quote-craft")).toBe(
        "/projects/quote-craft",
      );
      expect(fs.resolve("/projects", "~/../projects")).toBe("/projects");
    });

    it("normalizes trailing and duplicate slashes", () => {
      expect(fs.resolve("/", "/projects/")).toBe("/projects");
      expect(fs.resolve("/", "///projects///ai-agent///")).toBe(
        "/projects/ai-agent",
      );
      expect(fs.resolve("/projects/", "ai-agent//read.md/")).toBe(
        "/projects/ai-agent/read.md",
      );
      expect(fs.resolve("///", "///")).toBe("/");
    });
  });

  describe("parent()", () => {
    it("returns the parent directory and clamps root to /", () => {
      expect(fs.parent("/")).toBe("/");
      expect(fs.parent("/projects")).toBe("/");
      expect(fs.parent("/read.md")).toBe("/");
      expect(fs.parent("/projects/ai-agent")).toBe("/projects");
      expect(fs.parent("/projects/ai-agent/read.md")).toBe(
        "/projects/ai-agent",
      );
    });
  });

  describe("join()", () => {
    it("joins directory and child name without double slashes", () => {
      expect(fs.join("/", "projects")).toBe("/projects");
      expect(fs.join("/", "read.md")).toBe("/read.md");
      expect(fs.join("/projects", "ai-agent")).toBe("/projects/ai-agent");
      expect(fs.join("/projects/ai-agent", "read.md")).toBe(
        "/projects/ai-agent/read.md",
      );
    });
  });

  describe("isDir() and isFile()", () => {
    it("identifies known directories and rejects files or missing paths", () => {
      expect(fs.isDir("/")).toBe(true);
      expect(fs.isDir("/projects")).toBe(true);
      for (const project of EXPECTED_PROJECTS) {
        expect(fs.isDir(`/projects/${project}`)).toBe(true);
      }

      expect(fs.isDir("/read.md")).toBe(false);
      expect(fs.isDir("/projects/ai-agent/read.md")).toBe(false);
      expect(fs.isDir("/does-not-exist")).toBe(false);
    });

    it("identifies markdown files and rejects directories or non-indexed paths", () => {
      expect(fs.isFile("/read.md")).toBe(true);
      for (const project of EXPECTED_PROJECTS) {
        expect(fs.isFile(`/projects/${project}/read.md`)).toBe(true);
      }

      expect(fs.isFile("/")).toBe(false);
      expect(fs.isFile("/projects")).toBe(false);
      expect(fs.isFile("/cv.pdf")).toBe(false);
      expect(fs.isFile("/does-not-exist.md")).toBe(false);
    });
  });

  describe("read()", () => {
    it("returns non-empty markdown content for existing files", () => {
      const rootReadme = fs.read("/read.md");
      expect(typeof rootReadme).toBe("string");
      expect(rootReadme?.trim().length).toBeGreaterThan(0);

      for (const project of EXPECTED_PROJECTS) {
        const content = fs.read(`/projects/${project}/read.md`);
        expect(typeof content).toBe("string");
        expect(content?.trim().length).toBeGreaterThan(0);
      }
    });

    it("returns undefined for directories and missing files", () => {
      expect(fs.read("/")).toBeUndefined();
      expect(fs.read("/projects")).toBeUndefined();
      expect(fs.read("/missing.md")).toBeUndefined();
    });
  });

  describe("list()", () => {
    it("lists root entries sorted with / suffix on directories", () => {
      expect(fs.list("/")).toEqual(["projects/", "read.md"]);
    });

    it("lists all 8 projects under /projects sorted with / suffix", () => {
      const entries = fs.list("/projects");
      expect(entries).toHaveLength(8);
      expect(entries).toEqual(
        [...EXPECTED_PROJECTS].sort().map((name) => `${name}/`),
      );
    });

    it("lists files inside a project directory without / suffix", () => {
      for (const project of EXPECTED_PROJECTS) {
        expect(fs.list(`/projects/${project}`)).toEqual(["read.md"]);
      }
    });

    it("returns an empty list for files or non-existent paths", () => {
      expect(fs.list("/read.md")).toEqual([]);
      expect(fs.list("/nonexistent")).toEqual([]);
    });
  });
});
