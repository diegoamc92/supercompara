import type { ContentToBackground, BackgroundToContent } from "@/types";
import { fetchComparison } from "./price-fetcher";
import { getCached, setCached } from "./cache-manager";
import { getUserConfig, setUserConfig } from "@/utils/storage";

chrome.runtime.onMessage.addListener(
  (
    message: ContentToBackground,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (r: BackgroundToContent) => void
  ) => {
    if (message.type === "FETCH_COMPARISON") {
      const tabId = _sender.tab?.id;
      void handleFetchComparison(message.product, tabId, sendResponse);
      return true; // async response
    }

    if (message.type === "GET_USER_CONFIG") {
      void getUserConfig().then((config) =>
        sendResponse({ type: "USER_CONFIG", config })
      );
      return true;
    }

    return false;
  }
);

// Escucha mensajes desde el popup
chrome.runtime.onMessage.addListener(
  (message: { type: string; config?: import("@/types").UserConfig }) => {
    if (message.type === "SET_USER_CONFIG" && message.config) {
      void setUserConfig(message.config);
    }
  }
);

async function handleFetchComparison(
  product: Parameters<typeof fetchComparison>[0],
  tabId: number | undefined,
  sendResponse: (r: BackgroundToContent) => void
): Promise<void> {
  try {
    const cached = product.ean ? await getCached(product.ean) : null;

    if (cached) {
      sendResponse({ type: "COMPARISON_RESULT", result: cached });
      return;
    }

    const config = await getUserConfig();
    const result = await fetchComparison(product, config);

    if (product.ean) await setCached(product.ean, result);

    sendResponse({ type: "COMPARISON_RESULT", result });
    if (tabId !== undefined) {
      await chrome.tabs.sendMessage(tabId, {
        type: "COMPARISON_RESULT",
        result,
      } satisfies BackgroundToContent);
    }
  } catch (err) {
    sendResponse({
      type: "COMPARISON_ERROR",
      message: (err as Error).message,
    });
  }
}
