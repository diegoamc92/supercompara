import { describe, it, expect } from "vitest";
import {
  normalizePrice,
  effectivePrice,
  cheapestMarket,
  formatCLP,
} from "@/utils/price-utils";
import type { ComparisonResult, PriceSet } from "@/types";

describe("normalizePrice", () => {
  it("convierte string CLP con puntos a entero", () => {
    expect(normalizePrice("$1.290")).toBe(1290);
    expect(normalizePrice("$12.990")).toBe(12990);
  });
  it("retorna null para string vacío o inválido", () => {
    expect(normalizePrice("")).toBeNull();
    expect(normalizePrice(null)).toBeNull();
    expect(normalizePrice("sin precio")).toBeNull();
  });
  it("maneja número sin formato", () => {
    expect(normalizePrice("990")).toBe(990);
  });
});

describe("effectivePrice", () => {
  it("prefiere priceCard sobre priceRegular", () => {
    const prices: PriceSet = { priceRegular: 2000, priceSale: null, priceCard: 1500 };
    expect(effectivePrice(prices)).toBe(1500);
  });
  it("prefiere priceSale sobre priceRegular", () => {
    const prices: PriceSet = { priceRegular: 2000, priceSale: 1700, priceCard: null };
    expect(effectivePrice(prices)).toBe(1700);
  });
  it("toma el menor entre priceSale y priceCard", () => {
    const prices: PriceSet = { priceRegular: 2000, priceSale: 1700, priceCard: 1500 };
    expect(effectivePrice(prices)).toBe(1500);
  });
  it("cae a priceRegular si no hay oferta ni tarjeta", () => {
    const prices: PriceSet = { priceRegular: 2000, priceSale: null, priceCard: null };
    expect(effectivePrice(prices)).toBe(2000);
  });
  it("retorna null si todos son null", () => {
    const prices: PriceSet = { priceRegular: null, priceSale: null, priceCard: null };
    expect(effectivePrice(prices)).toBeNull();
  });
});

describe("cheapestMarket", () => {
  it("identifica el supermercado más barato", () => {
    const result = mockResult({ jumbo: 1290, lider: 990, tottus: 1100 });
    expect(cheapestMarket(result)).toBe("lider");
  });
  it("retorna null si todos tienen error", () => {
    const result = mockResult({ jumbo: null, lider: null, tottus: null });
    expect(cheapestMarket(result)).toBeNull();
  });
  it("precio con tarjeta gana si es menor", () => {
    const result = mockResult({ jumbo: 1500, lider: 1000, tottus: 800 });
    expect(cheapestMarket(result)).toBe("tottus");
  });
});

describe("formatCLP", () => {
  it("formatea con separador de miles chileno", () => {
    expect(formatCLP(1290)).toBe("$1.290");
    expect(formatCLP(12990)).toBe("$12.990");
  });
});

function mockResult(prices: Record<string, number | null>): ComparisonResult {
  const makeResult = (market: string, price: number | null) => ({
    supermarketId: market as "jumbo",
    matched: price !== null ? { sku: "1", name: "Producto", matchConfidence: "ean" as const } : null,
    prices: price !== null
      ? { priceRegular: price, priceSale: null, priceCard: null }
      : null,
    effectivePrice: price,
    fetchedAt: Date.now(),
    error: price === null ? "not_found" : null,
  });

  return {
    sourceProduct: {
      sourceMarket: "jumbo",
      sku: "1",
      ean: "1234567890123",
      name: "Producto Test",
      prices: { priceRegular: prices["jumbo"] ?? null, priceSale: null, priceCard: null },
    },
    results: {
      jumbo: makeResult("jumbo", prices["jumbo"] ?? null),
      lider: makeResult("lider", prices["lider"] ?? null),
      tottus: makeResult("tottus", prices["tottus"] ?? null),
    },
    cheapestMarket: null,
    computedAt: Date.now(),
  };
}
