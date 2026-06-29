import type { Product, SupermarketId } from "@/types";
import { extractJumboProduct } from "@/extractors/jumbo";
import { extractLiderProduct } from "@/extractors/lider";
import { extractTottusProduct } from "@/extractors/tottus";

export function extractProduct(market: SupermarketId): Product | null {
  switch (market) {
    case "jumbo":
      return extractJumboProduct(document);
    case "lider":
      return extractLiderProduct(document);
    case "tottus":
      return extractTottusProduct(document);
  }
}
