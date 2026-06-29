import type { ComparisonResult, CacheEntry } from "@/types";
import { PRICE_TTL_MS, CACHE_MAX_ENTRIES } from "@/constants/config";

function cacheKey(ean: string): string {
  return `cmp:ean:${ean}`;
}

export async function getCached(ean: string): Promise<ComparisonResult | null> {
  const key = cacheKey(ean);
  const result = await chrome.storage.local.get(key);
  const entry = result[key] as CacheEntry<ComparisonResult> | undefined;
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    await chrome.storage.local.remove(key);
    return null;
  }
  return entry.data;
}

export async function setCached(
  ean: string,
  data: ComparisonResult
): Promise<void> {
  await compactIfNeeded();
  const key = cacheKey(ean);
  const entry: CacheEntry<ComparisonResult> = {
    data,
    expiresAt: Date.now() + PRICE_TTL_MS,
  };
  await chrome.storage.local.set({ [key]: entry });
}

async function compactIfNeeded(): Promise<void> {
  const all = await chrome.storage.local.get(null);
  const cmpKeys = Object.keys(all).filter((k) => k.startsWith("cmp:"));
  if (cmpKeys.length < CACHE_MAX_ENTRIES) return;

  const sorted = cmpKeys.sort((a, b) => {
    const ea = (all[a] as CacheEntry<unknown>).expiresAt;
    const eb = (all[b] as CacheEntry<unknown>).expiresAt;
    return ea - eb;
  });

  await chrome.storage.local.remove(sorted.slice(0, 20));
}
