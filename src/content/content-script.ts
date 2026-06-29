import { detectSupermarket, isProductPage } from "./page-detector";
import { extractProduct } from "./supermarket-router";
import { mountWidget, updateWidget, unmountWidget } from "./widget/widget-host";
import type { BackgroundToContent } from "@/types";
import { WIDGET_DEBOUNCE_MS } from "@/constants/config";

let lastUrl = location.href;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function run(): void {
  const market = detectSupermarket();
  if (!market) return;
  if (!isProductPage(market)) {
    unmountWidget();
    return;
  }

  const product = extractProduct(market);
  if (!product) return;

  mountWidget();

  chrome.runtime.sendMessage(
    { type: "FETCH_COMPARISON", product },
    (response: BackgroundToContent) => {
      if (chrome.runtime.lastError) return;
      if (response?.type === "COMPARISON_RESULT") {
        updateWidget(response.result);
      }
    }
  );
}

// Escucha mensajes push desde el background
chrome.runtime.onMessage.addListener((message: BackgroundToContent) => {
  if (message.type === "COMPARISON_RESULT") {
    updateWidget(message.result);
  }
});

// Manejo de SPA navigation (popstate + MutationObserver sobre <title>)
function onUrlChange(): void {
  if (location.href === lastUrl) return;
  lastUrl = location.href;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(run, WIDGET_DEBOUNCE_MS);
}

window.addEventListener("popstate", onUrlChange);

new MutationObserver(onUrlChange).observe(
  document.querySelector("title") ?? document.documentElement,
  { childList: true, subtree: true, characterData: true }
);

run();
