import { WIDGET_ID } from "@/constants/config";
import type { ComparisonResult } from "@/types";
import { renderWidget } from "./widget-renderer";

let shadowRoot: ShadowRoot | null = null;

export function mountWidget(): void {
  if (document.getElementById(WIDGET_ID)) return;

  const host = document.createElement("div");
  host.id = WIDGET_ID;
  Object.assign(host.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: "2147483647",
  });

  shadowRoot = host.attachShadow({ mode: "closed" });

  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = chrome.runtime.getURL("src/content/widget/widget.css");
  shadowRoot.appendChild(style);

  renderLoading(shadowRoot);
  document.body.appendChild(host);
}

export function updateWidget(result: ComparisonResult): void {
  if (!shadowRoot) return;
  renderWidget(shadowRoot, result);
}

export function unmountWidget(): void {
  document.getElementById(WIDGET_ID)?.remove();
  shadowRoot = null;
}

function renderLoading(root: ShadowRoot): void {
  const el = document.createElement("div");
  el.className = "widget widget--loading";
  el.innerHTML = `
    <div class="widget__header">Supercompara</div>
    <div class="widget__skeleton"></div>
    <div class="widget__skeleton"></div>
  `;
  root.appendChild(el);
}
