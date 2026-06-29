import type { UserConfig } from "@/types";
import { DEFAULT_USER_CONFIG } from "@/constants/config";

export async function getUserConfig(): Promise<UserConfig> {
  const result = await chrome.storage.local.get("userConfig");
  return (result["userConfig"] as UserConfig | undefined) ?? DEFAULT_USER_CONFIG;
}

export async function setUserConfig(config: UserConfig): Promise<void> {
  await chrome.storage.local.set({ userConfig: config });
}
