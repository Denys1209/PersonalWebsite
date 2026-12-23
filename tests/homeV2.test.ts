// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import type App from "../src/app";
import {
  getFeaturedProjectSlugs,
  HOME_COUNTS,
  PROFILE,
  PROJECTS,
} from "../src/data/profile";
import { buildHomeHero } from "../src/views/normal/homeHero";
import { buildChildCards } from "../src/views/normal/projectGrid";
import NormalView from "../src/views/normalView";
import { VirtualFS } from "../src/virtualFS";

async function renderNormalRoute(path: string): Promise<HTMLElement> {
  const fs = new VirtualFS();
  const root = document.createElement("div");
  const mockApp = { fs } as unknown as App;
  const view = new NormalView(mockApp);
  view.mount(root);
  view.onNavigate(path);
  await new Promise((resolve) => setTimeout(resolve, 25));
  return root;
}

describe("Home V2 profile & featured lineup", () => {
  it("lists the exact 5 featured projects in order and excludes lang", () => {
    expect(getFeaturedProjectSlugs()).toEqual([
      "ai-chat",
      "eco-instagram",
      "ai-agent",
      "diplom-web-api",
      "skin-cancer-detection",
    ]);
    expect(PROJECTS.lang).toBeUndefined();
    expect(HOME_COUNTS.featured).toBe(5);
    expect(HOME_COUNTS.archive).toBe(9);
  });

  it("renders hero with updated tagline, 5 CTA chips (including LinkedIn), and 6 Neofetch rows", () => {
    const hero = buildHomeHero();
    expect(hero.querySelector(".tui-hero-tagline")?.textContent).toBe(
      PROFILE.tagline,
    );

    const chips = Array.from(
      hero.querySelectorAll<HTMLAnchorElement>(".tui-cta-bar a.tui-cta-chip"),
    );
    expect(chips).toHaveLength(5);
    expect(chips[0].classList.contains("tui-cta-chip--primary")).toBe(true);
    expect(chips.map((c) => c.getAttribute("href"))).toEqual([
      "#/projects",
      expect.stringContaining(".pdf"),
      "https://github.com/Denys1209",
      "https://www.linkedin.com/in/denys-ilchenko-dev/",
      "mailto:dentef767@gmail.com",
    ]);
    expect(chips[3].target).toBe("_blank");
    expect(chips[3].rel).toBe("noopener noreferrer");

    const specKeys = Array.from(hero.querySelectorAll(".tui-spec-key")).map(
      (el) => el.textContent,
    );
    expect(specKeys).toEqual([
      "role",
      "location",
      "availability",
      "education",
      "focus",
      "awards",
    ]);
    const specVals = Array.from(hero.querySelectorAll(".tui-spec-val")).map(
      (el) => el.textContent,
    );
    expect(specVals).toEqual([
      "SWE Intern / Junior SWE",
      "Co. Mayo, Ireland (Remote / Relocate)",
      "Immediate (Full-Time / Apprenticeship)",
      "QQI L5 Cloud · 589/625 CAO",
      ".NET · TypeScript · Python · Cloud",
      "2nd National AI · Infomatrix Silver",
    ]);
  });

  it("builds strictly 5 featured project cards with visual frames and separate links", () => {
    const fs = new VirtualFS();
    const result = buildChildCards(fs, "/projects", { headingTag: "h2" });
    expect(result).not.toBeNull();
    expect(result?.count).toBe(5);

    const cards = Array.from(
      result?.grid.querySelectorAll("article.tui-card") ?? [],
    );
    expect(cards).toHaveLength(5);
    expect(result?.grid.querySelectorAll("a a")).toHaveLength(0);

    const titles = cards.map(
      (card) => card.querySelector("h2.card-title")?.textContent,
    );
    expect(titles).toEqual([
      "ai-chat — Local Vision LLM Platform",
      "eco-instagram — Pollution Mapping",
      "ai-agent — Local Coding Agent",
      "diplom-web-api — Anytour Platform",
      "skin-cancer-detection",
    ]);

    expect(cards[0].classList.contains("tui-card--lead")).toBe(true);
    expect(cards[0].querySelector(".card-proof")).toBeNull();
    expect(cards[0].textContent).not.toContain("★");
    const aiChatImg =
      cards[0].querySelector<HTMLImageElement>("img.visual-img");
    expect(aiChatImg?.getAttribute("src")).toContain(
      "projects/ai-chat/chat-ui.webp",
    );
    expect(aiChatImg?.getAttribute("fetchpriority")).toBe("high");
    expect(cards[0].textContent).toContain("Python gRPC");
    expect(
      cards[0]
        .querySelector('a[href*="youtube.com/watch?v=ekQtCD5E190"]')
        ?.textContent?.trim(),
    ).toContain("[demo series ↗]");

    const aiAgentImg =
      cards[2].querySelector<HTMLImageElement>("img.visual-img");
    expect(aiAgentImg?.getAttribute("src")).toContain(
      "projects/ai-agent/agent-demo.gif",
    );
    expect(aiAgentImg?.getAttribute("loading")).toBe("lazy");
    expect(
      Array.from(cards[2].querySelectorAll("a")).map((a) => a.textContent),
    ).not.toContain("[demo video ↗]");

    const diplomImg =
      cards[3].querySelector<HTMLImageElement>("img.visual-img");
    expect(diplomImg?.getAttribute("src")).toContain(
      "projects/diplom-web-api/swagger-overview.webp",
    );
    expect(diplomImg?.getAttribute("loading")).toBe("lazy");
    expect(
      cards[3].querySelector(".visual-media--light-surface"),
    ).not.toBeNull();

    expect(cards[1].querySelector(".visual-frame--metrics")).not.toBeNull();
    expect(cards[4].querySelector(".visual-frame--metrics")).not.toBeNull();

    expect(cards[0].querySelector(".card-title-arrow")).toBeNull();
    for (const secondaryCard of cards.slice(1)) {
      const arrow = secondaryCard.querySelector(".card-title-arrow");
      expect(arrow?.textContent).toBe("→");
      expect(arrow?.getAttribute("aria-hidden")).toBe("true");
    }

    expect(cards[4].textContent).toContain("6,000");
    expect(cards[4].textContent).toContain("8 Binary");
    expect(cards[4].textContent).toContain("Offline");
    expect(cards[4].textContent).not.toContain("[Recall %]");

    const expectedSlugs = getFeaturedProjectSlugs();
    cards.forEach((card, idx) => {
      const slug = expectedSlugs[idx];
      const primaryLinks = card.querySelectorAll<HTMLAnchorElement>(
        "h2.card-title > a.card-link",
      );
      expect(primaryLinks).toHaveLength(1);
      expect(primaryLinks[0].getAttribute("href")).toBe(`#/projects/${slug}`);
      expect(card.querySelectorAll("a.card-link")).toHaveLength(1);

      const footerLinks = Array.from(
        card.querySelectorAll<HTMLAnchorElement>(".card-footer a"),
      );
      expect(footerLinks.length).toBeGreaterThan(0);
      for (const link of footerLinks) {
        expect(link.classList.contains("card-link")).toBe(false);
        if (link.getAttribute("href")?.startsWith("http")) {
          expect(link.getAttribute("target")).toBe("_blank");
        } else {
          expect(link.getAttribute("href")).toBe(`#/projects/${slug}`);
        }
        expect(link.closest("a.card-link")).toBeNull();
      }
    });
  });
});

describe("NormalView ~/home and #/projects routes", () => {
  it("renders ~/home sections in order with unified counts and single h1", async () => {
    const root = await renderNormalRoute("/");

    expect(root.querySelector(".tui-panel-meta")?.textContent).toBe(
      "5 FEATURED · 9 ARCHIVE · README.MD",
    );
    expect(root.querySelector(".tui-status-detail")?.textContent).toBe(
      "5 featured · 9 archive",
    );

    expect(root.querySelectorAll("h1")).toHaveLength(1);
    expect(root.querySelector("h1")?.textContent).toBe("Denys Ilchenko");

    const bodyChildren = Array.from(
      root.querySelector(".tui-panel-body")?.children ?? [],
    );
    expect(bodyChildren).toHaveLength(5);
    expect(bodyChildren[0].classList.contains("tui-hero")).toBe(true);
    expect(bodyChildren[1].id).toBe("projects");
    expect(bodyChildren[2].id).toBe("readme");
    const milestonePeriods = Array.from(
      bodyChildren[2].querySelectorAll(
        ".journey-rail .journey-milestone-period",
      ),
    ).map((el) => el.textContent);
    expect(milestonePeriods).toEqual([
      "2020–2021",
      "2022–2024",
      "2021–2025",
      "2024–2026",
      "2026–Present",
    ]);
    expect(bodyChildren[3].querySelector(".section-title")?.textContent).toBe(
      "Technical Skills",
    );
    expect(
      bodyChildren[4]
        .querySelector<HTMLAnchorElement>(".tui-archive-bar a")
        ?.getAttribute("href"),
    ).toBe("#/archive");

    const text = root.textContent ?? "";
    expect(text).not.toContain("Hi, I'm Denys Ilchenko");
    expect(text).not.toContain("MS SQL Server");
    expect(text).toContain("Step IT Academy");
    expect(text).toContain("589/625 CAO points");
    expect(text).toContain("Microsoft Azure");
    expect(text).toContain("LLM Integration");
    expect(text).toContain("AI Agents / Tool Use");
  });

  it("renders #/projects with visible h1, h2 cards, and strictly 5 featured builds", async () => {
    const root = await renderNormalRoute("/projects");

    expect(root.querySelectorAll("h1")).toHaveLength(1);
    expect(root.querySelector("h1")?.textContent).toBe("Featured Projects");
    expect(root.querySelector(".tui-panel-meta")?.textContent).toBe(
      "DIR · 5 projects",
    );
    expect(root.querySelectorAll("article.tui-card")).toHaveLength(5);
    expect(
      root.querySelectorAll("article.tui-card h2.card-title > a.card-link"),
    ).toHaveLength(5);
    expect(
      root.querySelectorAll("article.tui-card img.visual-img"),
    ).toHaveLength(3);
  });
});

describe("Case study and root markdown updates", () => {
  const fs = new VirtualFS();

  it("removes @blackFoxiCode from ai-chat/read.md while keeping the YouTube series link", () => {
    const md = fs.read("/projects/ai-chat/read.md") ?? "";
    expect(md).not.toMatch(/blackfoxi/i);
    expect(md).toContain(
      "https://www.youtube.com/watch?v=ekQtCD5E190&list=PLaiCi9FUe9uI&index=9",
    );
  });

  it("includes explicit contributions and honest ML evaluation sections", () => {
    const diplomMd = fs.read("/projects/diplom-web-api/read.md") ?? "";
    expect(diplomMd).toContain("## My Specific Contributions");
    expect(diplomMd).toContain("TypeGen");
    expect(diplomMd).toContain("Testcontainers");

    const skinMd = fs.read("/projects/skin-cancer-detection/read.md") ?? "";
    expect(skinMd).toContain("## Dataset, Evaluation & Limitations");
    expect(skinMd).toContain("6,000");
    expect(skinMd).toContain("Evaluation Notes");
  });
});
