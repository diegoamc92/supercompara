// TODO: validar selectores reales inspeccionando el DOM de cada supermercado

export const SHARED_SELECTORS = {
  PRODUCT_TITLE: "h1",
  SCRIPT_INLINE: "script:not([src])",
  LD_JSON: 'script[type="application/ld+json"]',
} as const;

export const JUMBO_SELECTORS = {
  PRODUCT_CONTAINER: '[class*="vtex-product-summary"]',
  PRICE_REGULAR: '[class*="listPrice"]',
  PRICE_SALE: '[class*="sellingPrice"]',
  PRICE_CARD: '[class*="cardPrice"], [class*="scotiabank"]',
  PRODUCT_EAN: '[data-product-ean]',
} as const;

export const LIDER_SELECTORS = {
  PRODUCT_CONTAINER: '[data-testid="product-detail"], .product-detail',
  PRICE_REGULAR: '[data-testid="price-before"], .price-before',
  PRICE_SALE: '[data-testid="price-main"], .price-main',
  PRICE_CARD: '[data-testid="price-card"], .price-lider',
} as const;

export const TOTTUS_SELECTORS = {
  PRODUCT_CONTAINER: '[class*="ProductDetailContainer"], [class*="product-detail"]',
  PRICE_REGULAR: '[class*="originalPrice"], [class*="normalPrice"]',
  PRICE_SALE: '[class*="salePrice"], [class*="offerPrice"]',
  PRICE_CMR: '[class*="cmrPrice"], [class*="cardPrice"]',
  NEXT_DATA: "__NEXT_DATA__",
} as const;

export const WIDGET_SELECTORS = {
  ROOT: ".widget",
  CLOSE_BTN: ".widget__close",
} as const;
