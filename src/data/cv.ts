import cvTechUrl from "../content/cv.pdf?url";
import cvExtendedUrl from "../content/cv-extended.pdf?url";

export type CvVariant = "tech" | "extended";

export const PDF_VIEWER_FRAGMENT = "#navpanes=0&view=FitH";

export interface CvDocument {
  readonly id: CvVariant;
  readonly key: string;
  readonly filename: string;
  readonly vfsPath: string;
  readonly url: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly meta: string;
  readonly pages: string;
  readonly format: string;
  readonly audience: string;
  readonly highlights: readonly string[];
  readonly statusDetail: string;
  readonly description: string;
  readonly hash: string;
  readonly iframeTitle: string;
}

export const CV_VARIANTS: Record<CvVariant, CvDocument> = {
  tech: {
    id: "tech",
    key: "1",
    filename: "cv.pdf",
    vfsPath: "/cv.pdf",
    url: cvTechUrl,
    label: "1-page Tech CV (Recommended)",
    shortLabel: "1-page Tech CV",
    meta: "PDF · 1 PAGE · TECH / SWE",
    pages: "1 page",
    format: "A4 PDF · ATS-friendly",
    audience: "SWE internships, graduate roles & tech recruiters",
    highlights: [
      "B.Sc. Computer Science (MTU) & core engineering modules",
      "Featured projects across distributed systems, AI agents & full-stack",
      "Core stack: TypeScript, Python, Java, C, SQL & Docker",
      "Selectable text with clickable GitHub and portfolio links",
    ],
    statusDetail: "1-page Tech CV · cv.pdf",
    description:
      "Concise 1-page ATS-friendly format tailored for software engineering internships, graduate roles, and tech recruiters.",
    hash: "#/cv",
    iframeTitle: "Denys Ilchenko — 1-Page Tech CV (PDF)",
  },
  extended: {
    id: "extended",
    key: "2",
    filename: "cv-extended.pdf",
    vfsPath: "/cv-extended.pdf",
    url: cvExtendedUrl,
    label: "2-page Extended CV",
    shortLabel: "2-page Extended CV",
    meta: "PDF · 2 PAGES · EXTENDED",
    pages: "2 pages",
    format: "A4 PDF · Irish / European",
    audience: "Detailed engineering, academic & European applications",
    highlights: [
      "Personal Profile & full B.Sc. Computer Science coursework",
      "Expanded project breakdowns including Local AI Code Agent",
      "Work, technical & volunteer experience history",
      "Selectable text with clickable GitHub and portfolio links",
    ],
    statusDetail: "2-page Extended CV · cv-extended.pdf",
    description:
      "Full 2-page Irish/European CV with Personal Profile, Local AI Code Agent, detailed coursework, and work/volunteer experience.",
    hash: "#/cv?v=extended",
    iframeTitle: "Denys Ilchenko — 2-Page Extended CV (PDF)",
  },
};

export const CV_VARIANT_ORDER: readonly CvVariant[] = ["tech", "extended"];

export function parseCvVariant(params: URLSearchParams): CvVariant {
  return params.get("v") === "extended" ? "extended" : "tech";
}
