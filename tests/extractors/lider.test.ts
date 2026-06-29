// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from "vitest";
import { extractLiderProduct, isLiderProductPage } from "@/extractors/lider";

describe("isLiderProductPage", () => {
  it("reconoce URLs de producto Lider", () => {
    expect(isLiderProductPage(new URL("https://www.lider.cl/supermercado/product/sku/123456"))).toBe(true);
    expect(isLiderProductPage(new URL("https://www.lider.cl/supermercado/category"))).toBe(false);
  });
});

describe("extractLiderProduct — precios del DOM", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <h1>Aceite Oliva Filippo Berio 500ml</h1>
      <div data-testid="price-before">$4.990</div>
      <div data-testid="price-main">$3.490</div>
      <div data-testid="price-card">$2.990</div>
      <script type="application/ld+json">
        { "gtin13": "8002210049403" }
      </script>
    `;
    Object.defineProperty(window, "location", {
      value: { pathname: "/supermercado/product/sku/654321", href: "https://www.lider.cl/supermercado/product/sku/654321" },
      writable: true,
    });
  });

  it("extrae priceRegular desde price-before", () => {
    const product = extractLiderProduct(document);
    expect(product?.prices.priceRegular).toBe(4990);
  });

  it("extrae priceSale desde price-main", () => {
    const product = extractLiderProduct(document);
    expect(product?.prices.priceSale).toBe(3490);
  });

  it("extrae priceCard desde price-card", () => {
    const product = extractLiderProduct(document);
    expect(product?.prices.priceCard).toBe(2990);
  });

  it("extrae EAN desde JSON-LD", () => {
    const product = extractLiderProduct(document);
    expect(product?.ean).toBe("8002210049403");
  });
});
