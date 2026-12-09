import cvTechUrl from "../content/cv.pdf?url";
import cvExtendedUrl from "../content/cv-extended.pdf?url";

export type CvVariant = "tech" | "extended";

export interface CvDocument {
  readonly id: CvVariant;
  readonly key: string;
  readonly filename: string;
  readonly vfsPath: string;
  readonly url: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly meta: string;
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
