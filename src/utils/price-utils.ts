import type { PriceSet, SupermarketId, ComparisonResult } from "@/types";

/** Convierte string de precio CLP a entero. Retorna null si no es parseable. */
export function normalizePrice(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const value = parseInt(digits, 10);
  return isNaN(value) ? null : value;
}

/** Precio mínimo alcanzable para el usuario con sus tarjetas */
export function effectivePrice(prices: PriceSet): number | null {
  const candidates = [prices.priceSale, prices.priceCard].filter(
    (v): v is number => v !== null
  );
  if (candidates.length > 0) return Math.min(...candidates);
  return prices.priceRegular;
}

/** Supermercado con el menor effectivePrice del ComparisonResult */
export function cheapestMarket(
  result: ComparisonResult
): SupermarketId | null {
  const entries = (
    Object.entries(result.results) as [SupermarketId, (typeof result.results)[SupermarketId]][]
  ).filter(([, r]) => r.effectivePrice !== null);

  if (entries.length === 0) return null;

  return entries.reduce((best, current) =>
    (current[1].effectivePrice as number) < (best[1].effectivePrice as number)
      ? current
      : best
  )[0];
}

export function formatCLP(amount: number): string {
  return `$${amount.toLocaleString("es-CL")}`;
}
