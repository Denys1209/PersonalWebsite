export interface StatusBarResult {
  bar: HTMLElement;
  scrollPctEl: HTMLSpanElement;
}

export function buildStatusBar(
  path: string,
  detail: string,
  onScrollTop: () => void,
): StatusBarResult {
  const bar = document.createElement("footer");
  bar.className = "tui-statusbar";

  const left = document.createElement("div");
  left.className = "tui-status-left";

  const pill = document.createElement("span");
  pill.className = "tui-mode-pill";
  pill.textContent = "NORMAL";

  const pathEl = document.createElement("span");
  pathEl.className = "tui-status-path";
  pathEl.textContent = path === "/" ? "~" : `~${path}`;

  const sep = document.createElement("span");
  sep.className = "tui-status-sep tui-status-detail-sep";
  sep.setAttribute("aria-hidden", "true");
  sep.textContent = "│";

  const detailEl = document.createElement("span");
  detailEl.className = "tui-status-detail";
  detailEl.textContent = detail;

  left.append(pill, pathEl, sep, detailEl);

  const right = document.createElement("div");
  right.className = "tui-status-right";

  const enc = document.createElement("span");
  enc.className = "tui-status-enc";
  enc.textContent = "UTF-8";

  const scrollPctEl = document.createElement("span");
  scrollPctEl.className = "tui-status-scroll";
  scrollPctEl.textContent = "0%";
  scrollPctEl.setAttribute("aria-label", "Scroll position");

  const topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.className = "tui-status-top";
  topBtn.textContent = "[↑ top]";
  topBtn.setAttribute("aria-label", "Scroll to top");
  topBtn.addEventListener("click", onScrollTop);

  const hint = document.createElement("span");
  hint.className = "tui-status-hint";
  const kbd = document.createElement("kbd");
  kbd.textContent = "`";
  hint.append("press ", kbd, " for terminal");

  right.append(enc, scrollPctEl, topBtn, hint);
  bar.append(left, right);

  return { bar, scrollPctEl };
}
