// TODO: validar endpoints reales con DevTools → Network en cada supermercado

export const JUMBO = {
  BASE: "https://www.jumbo.cl",
  SEARCH_BY_EAN: (ean: string) =>
    `https://www.jumbo.cl/api/catalog_system/pub/products/search?fq=alternateIds_EAN:${ean}&sc=1`,
  PRICES: (skuId: string) =>
    `https://www.jumbo.cl/_v/segment/pricing/prices/${skuId}`,
} as const;

export const LIDER = {
  BASE: "https://www.lider.cl",
  SEARCH: (query: string) =>
    `https://www.lider.cl/supermercado/product/search?query=${encodeURIComponent(query)}&rows=1`,
  PRODUCT: (skuId: string) =>
    `https://www.lider.cl/supermercado/product/sku/${skuId}`,
} as const;

export const TOTTUS = {
  BASE: "https://www.tottus.cl",
  SEARCH: (query: string) =>
    `https://www.tottus.cl/tottus-online/search?currentPage=0&pageSize=1&q=${encodeURIComponent(query)}&facetFilters=[]`,
} as const;
