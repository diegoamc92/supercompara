import type { SupermarketResult, UserConfig } from "@/types";
import { JUMBO } from "@/constants/endpoints";
import { normalizePrice, effectivePrice } from "@/utils/price-utils";
import { MAX_FETCH_TIMEOUT_MS } from "@/constants/config";

export async function searchJumboByEan(
  ean: string,
  _config: UserConfig
): Promise<SupermarketResult> {
  const base: SupermarketResult = {
    supermarketId: "jumbo",
    matched: null,
    prices: null,
    effectivePrice: null,
    fetchedAt: Date.now(),
    error: null,
  };

  try {
    const res = await fetchWithTimeout(JUMBO.SEARCH_BY_EAN(ean));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const products = (await res.json()) as VtexProduct[];
    if (!products.length) return { ...base, error: "not_found" };

    const product = products[0];
    const sku = product.items?.[0];
    if (!sku) return { ...base, error: "no_sku" };

    const prices = await fetchJumboPrices(sku.itemId);

    return {
      ...base,
      matched: {
        sku: sku.itemId,
        name: product.productName,
        matchConfidence: "ean",
      },
      prices,
      effectivePrice: effectivePrice(prices),
    };
  } catch (err) {
    return { ...base, error: (err as Error).message };
  }
}

async function fetchJumboPrices(skuId: string): Promise<import("@/types").PriceSet> {
  try {
    const res = await fetchWithTimeout(JUMBO.PRICES(skuId));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as VtexPriceResponse;
    return {
      priceRegular: normalizePrice(String(data.listPrice ?? "")),
      priceSale: normalizePrice(String(data.sellingPrice ?? "")),
      priceCard: normalizePrice(String(data.cardPrice ?? "")),
    };
  } catch {
    return { priceRegular: null, priceSale: null, priceCard: null };
  }
}

function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), MAX_FETCH_TIMEOUT_MS);
  return fetch(url, { signal: controller.signal }).finally(() =>
    clearTimeout(id)
  );
}

// Tipos mínimos de respuesta VTEX (TODO: expandir con la respuesta real)
interface VtexProduct {
  productName: string;
  items?: Array<{ itemId: string }>;
}

interface VtexPriceResponse {
  listPrice?: number;
  sellingPrice?: number;
  cardPrice?: number;
}
