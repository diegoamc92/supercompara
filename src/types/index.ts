export type SupermarketId = "jumbo" | "lider" | "tottus";
export type MatchConfidence = "ean" | "name";
export type DeliveryMethod = "delivery" | "pickup";

/** Todos los valores son enteros CLP. null = no disponible */
export interface PriceSet {
  priceRegular: number | null;
  priceSale: number | null;
  priceCard: number | null;
}

export interface Product {
  sourceMarket: SupermarketId;
  sku: string;
  ean: string | null;
  name: string;
  prices: PriceSet;
}

export interface MatchedProduct {
  sku: string;
  name: string;
  matchConfidence: MatchConfidence;
}

export interface SupermarketResult {
  supermarketId: SupermarketId;
  matched: MatchedProduct | null;
  prices: PriceSet | null;
  effectivePrice: number | null;
  fetchedAt: number;
  error: string | null;
}

export interface ComparisonResult {
  sourceProduct: Product;
  results: Record<SupermarketId, SupermarketResult>;
  cheapestMarket: SupermarketId | null;
  computedAt: number;
}

export interface UserConfig {
  commune: string;
  deliveryMethod: Record<SupermarketId, DeliveryMethod>;
}

export interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

// ─── Mensajes inter-capas ────────────────────────────────────────────────────

export type ContentToBackground =
  | { type: "FETCH_COMPARISON"; product: Product }
  | { type: "GET_USER_CONFIG" };

export type BackgroundToContent =
  | { type: "COMPARISON_RESULT"; result: ComparisonResult }
  | { type: "COMPARISON_ERROR"; message: string }
  | { type: "USER_CONFIG"; config: UserConfig };

export type PopupToBackground =
  | { type: "SET_USER_CONFIG"; config: UserConfig }
  | { type: "GET_USER_CONFIG" };
