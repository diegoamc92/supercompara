// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from "vitest";
import { extractJumboProduct, isJumboProductPage } from "@/extractors/jumbo";

describe("isJumboProductPage", () => {
  it("reconoce URLs de producto VTEX", () => {
    expect(isJumboProductPage(new URL("https://www.jumbo.cl/leche-colun/892341/p"))).toBe(true);
    expect(isJumboProductPage(new URL("https://www.jumbo.cl/category/leche"))).toBe(false);
  });
});

describe("extractJumboProduct — precios del DOM", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <h1>Leche Entera Colun 1L</h1>
      <span class="vtex-product-price-1-x-listPrice--summary">$1.290</span>
      <span class="vtex-product-price-1-x-sellingPrice--summary">$990</span>
      <span class="vtex-product-price-1-x-cardPrice--summary">$890</span>
      <script type="application/ld+json">
        { "gtin13": "7804660002222" }
      </script>
    `;
    Object.defineProperty(window, "location", {
      value: { pathname: "/leche-colun/892341/p", href: "https://www.jumbo.cl/leche-colun/892341/p" },
      writable: true,
    });
  });

  it("extrae priceRegular desde selector listPrice", () => {
    const product = extractJumboProduct(document);
    expect(product?.prices.priceRegular).toBe(1290);
  });

  it("extrae priceSale desde selector sellingPrice", () => {
    const product = extractJumboProduct(document);
    expect(product?.prices.priceSale).toBe(990);
  });

  it("extrae priceCard desde selector cardPrice", () => {
    const product = extractJumboProduct(document);
    expect(product?.prices.priceCard).toBe(890);
  });

  it("extrae EAN desde JSON-LD", () => {
    const product = extractJumboProduct(document);
    expect(product?.ean).toBe("7804660002222");
  });

  it("extrae SKU desde la URL", () => {
    const product = extractJumboProduct(document);
    expect(product?.sku).toBe("892341");
  });

  it("retorna null si no hay h1 ni nombre", () => {
    document.body.innerHTML = "<div>sin producto</div>";
    const product = extractJumboProduct(document);
    expect(product).toBeNull();
  });
});
