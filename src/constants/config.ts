import type { UserConfig } from "@/types";

export const PRICE_TTL_MS = 15 * 60 * 1000;
export const MAX_FETCH_TIMEOUT_MS = 8_000;
export const CACHE_MAX_ENTRIES = 200;
export const WIDGET_DEBOUNCE_MS = 500;
export const WIDGET_ID = "scrp-widget-host";

export const DEFAULT_USER_CONFIG: UserConfig = {
  commune: "Santiago",
  deliveryMethod: {
    jumbo: "delivery",
    lider: "delivery",
    tottus: "delivery",
  },
};
