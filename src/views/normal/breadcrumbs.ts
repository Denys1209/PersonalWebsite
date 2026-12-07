function createLink(label: string, path: string): HTMLAnchorElement {
  const a = document.createElement("a");
  a.href = "#" + encodeURI(path);
  a.textContent = label;
  return a;
}

export function buildBreadcrumbs(path: string): HTMLElement {
  const nav = document.createElement("nav");
  nav.setAttribute("aria-label", "Breadcrumb");
  nav.className = "breadcrumbs";

  const crumbs = [{ label: "~/home", path: "/" }];

  let acc = "";
  for (const part of path.split("/").filter(Boolean)) {
    acc += "/" + part;
    crumbs.push({ label: part, path: acc });
  }

  crumbs.forEach((c, i) => {
    if (i > 0) {
      const sep = document.createElement("span");
      sep.className = "breadcrumbs-sep";
      sep.setAttribute("aria-hidden", "true");
      sep.textContent = "/";
      nav.append(sep);
    }

    if (i === crumbs.length - 1) {
      const here = document.createElement("span");
      here.className = "breadcrumbs-label";
      here.textContent = c.label;
      here.setAttribute("aria-current", "page");
      nav.append(here);
    } else {
      nav.append(createLink(c.label, c.path));
    }
  });

  return nav;
}
