import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");

const candidates = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

const browserBin = candidates.find((candidate) => existsSync(candidate));
if (!browserBin) {
  console.error(
    "No Chrome/Edge executable found. Set CHROME_PATH to your browser binary.",
  );
  process.exit(1);
}

const jobs = [
  {
    input: resolve(root, "src/content/cv/cv-1page-tech.html"),
    output: resolve(root, "src/content/cv.pdf"),
  },
  {
    input: resolve(root, "src/content/cv/cv-2page-traditional.html"),
    output: resolve(root, "src/content/cv-extended.pdf"),
  },
];

for (const job of jobs) {
  const fileUrl = pathToFileURL(job.input).href;
  execFileSync(
    browserBin,
    [
      "--headless",
      "--disable-gpu",
      "--no-pdf-header-footer",
      `--print-to-pdf=${job.output}`,
      fileUrl,
    ],
    { stdio: "inherit" },
  );
  console.log(`Generated ${job.output}`);
}
