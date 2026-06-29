import { describe, it, expect, vi, beforeEach } from "vitest";
import { searchLiderByEan } from "@/api/lider-api";
import type { UserConfig } from "@/types";

const mockConfig: UserConfig = {
  commune: "Santiago",
  deliveryMethod: { jumbo: "delivery", lider: "delivery", tottus: "delivery" },
};

describe("searchLiderByEan — extracción de precios desde API", () => {
  beforeEach(() => vi.resetAllMocks());

  it("extrae precios enteros desde respuesta Lider", async () => {
    const response = {
      products: [
        {
          productId: "654321",
          productName: "Aceite Oliva 500ml",
          priceCompare: 4990,
          price: 3490,
          cardPrice: 2990,
        },
      ],
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(response) }));

    const result = await searchLiderByEan("8002210049403", mockConfig);

    expect(result.error).toBeNull();
    expect(result.prices?.priceRegular).toBe(4990);
    expect(result.prices?.priceSale).toBe(3490);
    expect(result.prices?.priceCard).toBe(2990);
    expect(result.effectivePrice).toBe(2990);
  });

  it("retorna error not_found si products está vacío", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({ products: [] }) }));
    const result = await searchLiderByEan("0000000000000", mockConfig);
    expect(result.error).toBe("not_found");
  });
});
