import type { Product, PriceSet } from "@/types";
import { JUMBO_SELECTORS, SHARED_SELECTORS } from "@/constants/selectors";
import { normalizePrice } from "@/utils/price-utils";

export function isJumboProductPage(url: URL): boolean {
  return /\/p$/.test(url.pathname) || url.pathname.includes("/product/");
}

export function extractJumboProduct(doc: Document): Product | null {
  const ean = extractEan(doc);
  const sku = extractSku(doc);
  const name = extractName(doc);

  if (!sku || !name) return null;

  return {
    sourceMarket: "jumbo",
    sku,
    ean,
    name,
    prices: extractPrices(doc),
  };
}

function extractEan(doc: Document): string | null {
  // Prioridad 1: window.__PRELOADED_STATE__ (VTEX)
  const scripts = doc.querySelectorAll(SHARED_SELECTORS.SCRIPT_INLINE);
  for (const script of scripts) {
    const match = script.textContent?.match(/"EAN"\s*:\s*"(\d{8,14})"/);
    if (match?.[1]) return match[1];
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

  // Prioridad 3: atributo data
  const el = doc.querySelector(JUMBO_SELECTORS.PRODUCT_EAN);
  return el?.getAttribute("data-product-ean") ?? null;
}

function extractSku(doc: Document): string | null {
  const match = location.pathname.match(/\/(\d+)\/p$/);
  if (match?.[1]) return match[1];
  const url = new URL(doc.URL);
  const sku = url.searchParams.get("skuId");
  return sku;
}

function extractName(doc: Document): string | null {
  const h1 = doc.querySelector(SHARED_SELECTORS.PRODUCT_TITLE);
  return h1?.textContent?.trim() ?? null;
}

function extractPrices(doc: Document): PriceSet {
  return {
    priceRegular: normalizePrice(
      doc.querySelector(JUMBO_SELECTORS.PRICE_REGULAR)?.textContent
    ),
    priceSale: normalizePrice(
      doc.querySelector(JUMBO_SELECTORS.PRICE_SALE)?.textContent
    ),
    priceCard: normalizePrice(
      doc.querySelector(JUMBO_SELECTORS.PRICE_CARD)?.textContent
    ),
  };
}
