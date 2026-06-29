import { describe, it, expect, vi, beforeEach } from "vitest";
import { searchTottusByEan } from "@/api/tottus-api";
import type { UserConfig } from "@/types";

const mockConfig: UserConfig = {
  commune: "Santiago",
  deliveryMethod: { jumbo: "delivery", lider: "delivery", tottus: "delivery" },
};

describe("searchTottusByEan — extracción de precios desde API", () => {
  beforeEach(() => vi.resetAllMocks());

  it("extrae precios enteros desde respuesta Tottus", async () => {
    const response = {
      results: [
        {
          productId: "112233",
          name: "Aceite Vegetal Ideal 900ml",
          normalPrice: 1890,
          offerPrice: 1490,
          cmrPrice: 1290,
        },
      ],
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(response) }));

    const result = await searchTottusByEan("7802800106007", mockConfig);

    expect(result.error).toBeNull();
    expect(result.prices?.priceRegular).toBe(1890);
    expect(result.prices?.priceSale).toBe(1490);
    expect(result.prices?.priceCard).toBe(1290);
    expect(result.effectivePrice).toBe(1290);
  });

  it("retorna error not_found si results está vacío", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({ results: [] }) }));
    const result = await searchTottusByEan("0000000000000", mockConfig);
    expect(result.error).toBe("not_found");
  });
});
