const modules = import.meta.glob("./content/**/*.md", {
    query: "?raw",
    import: "default",
    eager: true
}) as Record<string, string>;

export class VirtualFS {
  private files = new Map<string, string>();
  private dirs = new Set<string>(["/"]);
  private dirIndex = new Map<string, string[]>();

  constructor(entries: Record<string, string> = modules) {
    const indexSets = new Map<string, Set<string>>([["/", new Set()]]);

    const addEntry = (dir: string, entry: string) => {
      let set = indexSets.get(dir);
      if (!set) {
        set = new Set();
        indexSets.set(dir, set);
      }
      set.add(entry);
    };

    for (const [key, text] of Object.entries(entries)) {
      const stripped = key.startsWith("./content")
        ? key.slice("./content".length)
        : key;
      const path = stripped.startsWith("/") ? stripped : "/" + stripped;
      this.files.set(path, text);

      const segments = path.split("/").filter(Boolean);
      let currentDir = "/";

      for (let i = 0; i < segments.length - 1; i++) {
        const seg = segments[i];
        addEntry(currentDir, seg + "/");
        currentDir = currentDir === "/" ? "/" + seg : currentDir + "/" + seg;
        this.dirs.add(currentDir);
        if (!indexSets.has(currentDir)) {
          indexSets.set(currentDir, new Set());
        }
      }

      const fileName = segments[segments.length - 1];
      if (fileName) {
        addEntry(currentDir, fileName);
      }
    }

    for (const [dir, names] of indexSets) {
      this.dirIndex.set(dir, [...names].sort());
    }
  }

  public resolve(cwd: string, input: string): string {
    const normalized =
      input === "~" ? "/" : input.startsWith("~/") ? input.slice(1) : input;

    const parts = normalized.startsWith("/")
      ? []
      : cwd.split("/").filter((s) => s !== "");

    for (const seg of normalized.split("/")) {
      if (seg === "" || seg === ".") continue;
      if (seg === "..") parts.pop();
      else parts.push(seg);
    }

    return "/" + parts.join("/");
  }

  public isDir(path: string) {
    return this.dirs.has(path);
  }
  public isFile(path: string) {
    return this.files.has(path);
  }
  public read(path: string) {
    return this.files.get(path);
  }

  public list(path: string): string[] {
    const normalized =
      path.length > 1 ? path.replace(/\/+$/, "") || "/" : path;
    const entries = this.dirIndex.get(normalized);
    return entries ? [...entries] : [];
  }

  public parent(path: string): string {
    return path.slice(0, path.lastIndexOf("/")) || "/";
  }

  public join(dir: string, name: string): string {
    return dir === "/" ? "/" + name : dir + "/" + name;
  }
}