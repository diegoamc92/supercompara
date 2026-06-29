// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from "vitest";
import { extractTottusProduct, isTottusProductPage } from "@/extractors/tottus";

describe("isTottusProductPage", () => {
  it("reconoce URLs de producto Tottus", () => {
    expect(isTottusProductPage(new URL("https://www.tottus.cl/tottus/product/aceite-vegetal-123456.html"))).toBe(true);
    expect(isTottusProductPage(new URL("https://www.tottus.cl/tottus/category/aceites"))).toBe(false);
  });
});

describe("extractTottusProduct — precios del DOM", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <h1>Aceite Vegetal Ideal 900ml</h1>
      <span class="ProductDetailContainer__originalPrice">$1.890</span>
      <span class="ProductDetailContainer__salePrice">$1.490</span>
      <span class="ProductDetailContainer__cmrPrice">$1.290</span>
      <script id="__NEXT_DATA__" type="application/json">
        { "props": { "pageProps": { "product": { "ean": "7802800106007" } } } }
      </script>
    `;
    Object.defineProperty(window, "location", {
      value: { pathname: "/tottus/product/aceite-vegetal-ideal-900ml-112233.html", href: "https://www.tottus.cl/tottus/product/aceite-vegetal-ideal-900ml-112233.html" },
      writable: true,
    });
  });

  it("extrae priceRegular desde originalPrice", () => {
    const product = extractTottusProduct(document);
    expect(product?.prices.priceRegular).toBe(1890);
  });

  it("extrae priceSale desde salePrice", () => {
    const product = extractTottusProduct(document);
    expect(product?.prices.priceSale).toBe(1490);
  });

  it("extrae priceCard (CMR) desde cmrPrice", () => {
    const product = extractTottusProduct(document);
    expect(product?.prices.priceCard).toBe(1290);
  });

  it("extrae EAN desde __NEXT_DATA__", () => {
    const product = extractTottusProduct(document);
    expect(product?.ean).toBe("7802800106007");
  });
});
