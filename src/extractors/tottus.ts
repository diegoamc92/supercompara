import type { Product, PriceSet } from "@/types";
import { TOTTUS_SELECTORS, SHARED_SELECTORS } from "@/constants/selectors";
import { normalizePrice } from "@/utils/price-utils";

export function isTottusProductPage(url: URL): boolean {
  return (
    url.pathname.includes("/tottus/product/") ||
    /[\w-]+-\d{6,}\.html$/.test(url.pathname)
  );
}

export function extractTottusProduct(doc: Document): Product | null {
  const ean = extractEan(doc);
  const sku = extractSku(doc);
  const name = extractName(doc);

  if (!sku || !name) return null;

  return {
    sourceMarket: "tottus",
    sku,
    ean,
    name,
    prices: extractPrices(doc),
  };
}

function extractEan(doc: Document): string | null {
  // Prioridad 1: window.__NEXT_DATA__ (Next.js)
  const nextData = doc.getElementById(TOTTUS_SELECTORS.NEXT_DATA);
  if (nextData?.textContent) {
    try {
      const data = JSON.parse(nextData.textContent) as Record<string, unknown>;
      const ean = deepFind(data, "ean") ?? deepFind(data, "gtin");
      if (typeof ean === "string") return ean;
    } catch {
      // ignorar JSON inválido
    }
  }

  // Prioridad 2: JSON-LD
  const ldJson = doc.querySelector(SHARED_SELECTORS.LD_JSON);
  if (ldJson?.textContent) {
    try {
      const data = JSON.parse(ldJson.textContent) as Record<string, unknown>;
      const gtin = (data["gtin13"] ?? data["gtin"]) as string | undefined;
      if (gtin) return gtin;
    } catch {
      // ignorar JSON inválido
    }
  }

  return null;
}

function deepFind(obj: unknown, key: string, depth = 0): unknown {
  if (depth > 8 || typeof obj !== "object" || obj === null) return undefined;
  if (key in (obj as Record<string, unknown>)) {
    return (obj as Record<string, unknown>)[key];
  }
  for (const v of Object.values(obj as Record<string, unknown>)) {
    const found = deepFind(v, key, depth + 1);
    if (found !== undefined) return found;
  }
  return undefined;
}

function extractSku(_doc: Document): string | null {
  const match = location.pathname.match(/[\w-]+-(\d{6,})\.html$/);
  if (match?.[1]) return match[1];
  const match2 = location.pathname.match(/\/product\/(\d+)/);
  return match2?.[1] ?? null;
}

function extractName(doc: Document): string | null {
  const h1 = doc.querySelector(SHARED_SELECTORS.PRODUCT_TITLE);
  return h1?.textContent?.trim() ?? null;
}

function extractPrices(doc: Document): PriceSet {
  return {
    priceRegular: normalizePrice(
      doc.querySelector(TOTTUS_SELECTORS.PRICE_REGULAR)?.textContent
    ),
    priceSale: normalizePrice(
      doc.querySelector(TOTTUS_SELECTORS.PRICE_SALE)?.textContent
    ),
    priceCard: normalizePrice(
      doc.querySelector(TOTTUS_SELECTORS.PRICE_CMR)?.textContent
    ),
  };
}
