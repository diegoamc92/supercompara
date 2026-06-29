import type { UserConfig, SupermarketId, DeliveryMethod } from "@/types";
import { getUserConfig, setUserConfig } from "@/utils/storage";

async function init(): Promise<void> {
  const config = await getUserConfig();

  (document.getElementById("commune") as HTMLSelectElement).value =
    config.commune;

  for (const market of ["jumbo", "lider", "tottus"] as SupermarketId[]) {
    const sel = document.getElementById(
      `delivery-${market}`
    ) as HTMLSelectElement;
    sel.value = config.deliveryMethod[market];
  }

  document.getElementById("save")?.addEventListener("click", () => {
    void save();
  });
}

async function save(): Promise<void> {
  const commune = (document.getElementById("commune") as HTMLSelectElement)
    .value;

  const deliveryMethod = {} as Record<SupermarketId, DeliveryMethod>;
  for (const market of ["jumbo", "lider", "tottus"] as SupermarketId[]) {
    deliveryMethod[market] = (
      document.getElementById(`delivery-${market}`) as HTMLSelectElement
    ).value as DeliveryMethod;
  }

  const config: UserConfig = { commune, deliveryMethod };
  await setUserConfig(config);

  chrome.runtime.sendMessage({ type: "SET_USER_CONFIG", config });

  const status = document.getElementById("status") as HTMLParagraphElement;
  status.textContent = "✓ Guardado";
  setTimeout(() => {
    status.textContent = "";
  }, 2000);
}

void init();
