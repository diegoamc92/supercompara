import type { SupermarketResult, UserConfig } from "@/types";
import { TOTTUS } from "@/constants/endpoints";
import { normalizePrice, effectivePrice } from "@/utils/price-utils";
import { MAX_FETCH_TIMEOUT_MS } from "@/constants/config";

export async function searchTottusByEan(
  ean: string,
  _config: UserConfig
): Promise<SupermarketResult> {
  const base: SupermarketResult = {
    supermarketId: "tottus",
    matched: null,
    prices: null,
    effectivePrice: null,
    fetchedAt: Date.now(),
    error: null,
  };

  try {
    const res = await fetchWithTimeout(TOTTUS.SEARCH(ean));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = (await res.json()) as TottusSearchResponse;
    const product = data.results?.[0];
    if (!product) return { ...base, error: "not_found" };

    const prices: import("@/types").PriceSet = {
      priceRegular: normalizePrice(String(product.normalPrice ?? product.originalPrice ?? "")),
      priceSale: normalizePrice(String(product.offerPrice ?? product.salePrice ?? "")),
      priceCard: normalizePrice(String(product.cmrPrice ?? product.cardPrice ?? "")),
    };

    return {
      ...base,
      matched: {
        sku: String(product.productId ?? product.sku),
        name: product.name,
        matchConfidence: "ean",
      },
      prices,
      effectivePrice: effectivePrice(prices),
    };
  } catch (err) {
    return { ...base, error: (err as Error).message };
  }
}

function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), MAX_FETCH_TIMEOUT_MS);
  return fetch(url, { signal: controller.signal }).finally(() =>
    clearTimeout(id)
  );
}

// Tipos mínimos de respuesta Tottus/Falabella (TODO: expandir con la respuesta real)
interface TottusSearchResponse {
  results?: Array<{
    productId?: string | number;
    sku?: string | number;
    name: string;
    normalPrice?: number;
    originalPrice?: number;
    offerPrice?: number;
    salePrice?: number;
    cmrPrice?: number;
    cardPrice?: number;
  }>;
}
