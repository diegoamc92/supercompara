import type { SupermarketResult, UserConfig } from "@/types";
import { LIDER } from "@/constants/endpoints";
import { normalizePrice, effectivePrice } from "@/utils/price-utils";
import { MAX_FETCH_TIMEOUT_MS } from "@/constants/config";

export async function searchLiderByEan(
  ean: string,
  _config: UserConfig
): Promise<SupermarketResult> {
  const base: SupermarketResult = {
    supermarketId: "lider",
    matched: null,
    prices: null,
    effectivePrice: null,
    fetchedAt: Date.now(),
    error: null,
  };

  try {
    const res = await fetchWithTimeout(LIDER.SEARCH(ean));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = (await res.json()) as LiderSearchResponse;
    const product = data.products?.[0];
    if (!product) return { ...base, error: "not_found" };

    const prices: import("@/types").PriceSet = {
      priceRegular: normalizePrice(String(product.priceCompare ?? "")),
      priceSale: normalizePrice(String(product.price ?? "")),
      priceCard: normalizePrice(String(product.cardPrice ?? product.priceCard ?? "")),
    };

    return {
      ...base,
      matched: {
        sku: String(product.productId),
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

function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), MAX_FETCH_TIMEOUT_MS);
  return fetch(url, { signal: controller.signal }).finally(() =>
    clearTimeout(id)
  );
}

// Tipos mínimos de respuesta Lider (TODO: expandir con la respuesta real)
interface LiderSearchResponse {
  products?: Array<{
    productId: string | number;
    productName: string;
    price?: number;
    priceCompare?: number;
    cardPrice?: number;
    priceCard?: number;
  }>;
}
