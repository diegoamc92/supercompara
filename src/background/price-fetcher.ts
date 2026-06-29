import type { Product, ComparisonResult, SupermarketResult, UserConfig } from "@/types";
import { searchJumboByEan } from "@/api/jumbo-api";
import { searchLiderByEan } from "@/api/lider-api";
import { searchTottusByEan } from "@/api/tottus-api";
import { cheapestMarket, effectivePrice } from "@/utils/price-utils";

export async function fetchComparison(
  product: Product,
  config: UserConfig
): Promise<ComparisonResult> {
  const othersMap: Record<
    string,
    (ean: string, cfg: UserConfig) => Promise<SupermarketResult>
  > = {
    jumbo: searchJumboByEan,
    lider: searchLiderByEan,
    tottus: searchTottusByEan,
  };

  // El supermercado fuente ya tiene precios del DOM; solo buscamos los otros dos
  const otherMarkets = (["jumbo", "lider", "tottus"] as const).filter(
    (m) => m !== product.sourceMarket
  );

  const ean = product.ean ?? product.name;

  const settled = await Promise.allSettled(
    otherMarkets.map((market) => othersMap[market](ean, config))
  );

  const sourceResult: SupermarketResult = {
    supermarketId: product.sourceMarket,
    matched: { sku: product.sku, name: product.name, matchConfidence: "ean" },
    prices: product.prices,
    effectivePrice: effectivePrice(product.prices),
    fetchedAt: Date.now(),
    error: null,
  };

  const results: Record<string, SupermarketResult> = {
    [product.sourceMarket]: sourceResult,
  };

  settled.forEach((r, i) => {
    const market = otherMarkets[i];
    results[market] =
      r.status === "fulfilled"
        ? r.value
        : {
            supermarketId: market,
            matched: null,
            prices: null,
            effectivePrice: null,
            fetchedAt: Date.now(),
            error: r.reason instanceof Error ? r.reason.message : "unknown",
          };
  });

  const comparison: ComparisonResult = {
    sourceProduct: product,
    results: results as ComparisonResult["results"],
    cheapestMarket: null,
    computedAt: Date.now(),
  };

  comparison.cheapestMarket = cheapestMarket(comparison);
  return comparison;
}
