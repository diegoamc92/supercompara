import type { SupermarketId } from "@/types";
import { isJumboProductPage } from "@/extractors/jumbo";
import { isLiderProductPage } from "@/extractors/lider";
import { isTottusProductPage } from "@/extractors/tottus";

export function detectSupermarket(): SupermarketId | null {
  const host = location.hostname;
  if (host.includes("jumbo.cl")) return "jumbo";
  if (host.includes("lider.cl")) return "lider";
  if (host.includes("tottus.cl")) return "tottus";
  return null;
}

export function isProductPage(market: SupermarketId): boolean {
  const url = new URL(location.href);
  switch (market) {
    case "jumbo":
      return isJumboProductPage(url);
    case "lider":
      return isLiderProductPage(url);
    case "tottus":
      return isTottusProductPage(url);
  }
}
