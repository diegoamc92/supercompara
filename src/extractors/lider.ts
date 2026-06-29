import type { Product, PriceSet } from "@/types";
import { LIDER_SELECTORS, SHARED_SELECTORS } from "@/constants/selectors";
import { normalizePrice } from "@/utils/price-utils";

export function isLiderProductPage(url: URL): boolean {
  return (
    url.pathname.includes("/product/sku/") ||
    url.pathname.includes("/p/") ||
    /\/\d{6,}$/.test(url.pathname)
  );
}

export function extractLiderProduct(doc: Document): Product | null {
  const ean = extractEan(doc);
  const sku = extractSku(doc);
  const name = extractName(doc);

  if (!sku || !name) return null;

  return {
    sourceMarket: "lider",
    sku,
    ean,
    name,
    prices: extractPrices(doc),
  };
}

function extractEan(doc: Document): string | null {
  // Prioridad 1: JSON-LD
  const ldJson = doc.querySelector(SHARED_SELECTORS.LD_JSON);
  if (ldJson?.textContent) {
    try {
      const data = JSON.parse(ldJson.textContent) as Record<string, unknown>;
      const gtin = (data["gtin13"] ?? data["gtin"] ?? data["mpn"]) as string | undefined;
      if (gtin) return gtin;
    } catch {
      // ignorar JSON inválido
    }
  }

  // Prioridad 2: dataLayer
  const scripts = doc.querySelectorAll(SHARED_SELECTORS.SCRIPT_INLINE);
  for (const script of scripts) {
    const match = script.textContent?.match(/['"](ean|gtin)['"]\s*:\s*['"](\d{8,14})['"]/i);
    if (match?.[2]) return match[2];
  }

  return null;
}

function extractSku(_doc: Document): string | null {
  const match = location.pathname.match(/\/product\/sku\/(\d+)/);
  if (match?.[1]) return match[1];
  const match2 = location.pathname.match(/\/(\d{6,})(?:\/|$)/);
  return match2?.[1] ?? null;
}

function extractName(doc: Document): string | null {
  const h1 = doc.querySelector(SHARED_SELECTORS.PRODUCT_TITLE);
  return h1?.textContent?.trim() ?? null;
}

function extractPrices(doc: Document): PriceSet {
  return {
    priceRegular: normalizePrice(
      doc.querySelector(LIDER_SELECTORS.PRICE_REGULAR)?.textContent
    ),
    priceSale: normalizePrice(
      doc.querySelector(LIDER_SELECTORS.PRICE_SALE)?.textContent
    ),
    priceCard: normalizePrice(
      doc.querySelector(LIDER_SELECTORS.PRICE_CARD)?.textContent
    ),
  };
}
