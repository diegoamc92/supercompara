import type { ContentToBackground, BackgroundToContent } from "@/types";

export function sendToBackground(
  message: ContentToBackground
): Promise<BackgroundToContent> {
  return chrome.runtime.sendMessage(message);
}

export function sendToTab(
  tabId: number,
  message: BackgroundToContent
): Promise<void> {
  return chrome.tabs.sendMessage(tabId, message);
}

export function onBackgroundMessage(
  handler: (
    message: ContentToBackground,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: BackgroundToContent) => void
  ) => boolean | void
): void {
  chrome.runtime.onMessage.addListener(handler);
}
