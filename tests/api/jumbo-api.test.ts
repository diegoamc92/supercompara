import { describe, it, expect, vi, beforeEach } from "vitest";
import { searchJumboByEan } from "@/api/jumbo-api";
import type { UserConfig } from "@/types";

const mockConfig: UserConfig = {
  commune: "Santiago",
  deliveryMethod: { jumbo: "delivery", lider: "delivery", tottus: "delivery" },
};

describe("searchJumboByEan — extracción de precios desde API", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("extrae precios enteros desde respuesta VTEX", async () => {
    const searchResponse = [
      {
        productName: "Leche Entera Colun 1L",
        items: [{ itemId: "892341" }],
      },
    ];
    const priceResponse = {
      listPrice: 1290,
      sellingPrice: 990,
      cardPrice: 890,
    };

    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(searchResponse) })
        .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(priceResponse) })
    );

    const result = await searchJumboByEan("7804660002222", mockConfig);

    expect(result.error).toBeNull();
    expect(result.prices?.priceRegular).toBe(1290);
    expect(result.prices?.priceSale).toBe(990);
    expect(result.prices?.priceCard).toBe(890);
    expect(result.effectivePrice).toBe(890);
  });

  it("retorna error not_found si el search no trae resultados", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve([]) }));
    const result = await searchJumboByEan("0000000000000", mockConfig);
    expect(result.error).toBe("not_found");
    expect(result.prices).toBeNull();
  });

  it("retorna error en caso de HTTP error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    const result = await searchJumboByEan("7804660002222", mockConfig);
    expect(result.error).toBeTruthy();
  });
});
