import type { ComparisonResult, SupermarketId } from "@/types";
import { formatCLP } from "@/utils/price-utils";
import { WIDGET_SELECTORS } from "@/constants/selectors";

const LABELS: Record<SupermarketId, string> = {
  jumbo: "Jumbo",
  lider: "Lider",
  tottus: "Tottus",
};

export function renderWidget(
  root: ShadowRoot,
  result: ComparisonResult
): void {
  const existing = root.querySelector(WIDGET_SELECTORS.ROOT);
  if (existing) existing.remove();

  const el = document.createElement("div");
  el.className = "widget";

  const rows = (["jumbo", "lider", "tottus"] as SupermarketId[])
    .map((market) => buildRow(market, result))
    .join("");

  el.innerHTML = `
    <div class="widget__header">
      <span>Supercompara</span>
      <button class="widget__close" aria-label="Cerrar">✕</button>
    </div>
    <div class="widget__rows">${rows}</div>
    <div class="widget__footer">Precios pueden variar · ${new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })}</div>
  `;

  el.querySelector(WIDGET_SELECTORS.CLOSE_BTN)?.addEventListener("click", () => {
    root.host.remove();
  });

  root.appendChild(el);
}

function buildRow(market: SupermarketId, result: ComparisonResult): string {
  const r = result.results[market];
  const isSource = market === result.sourceProduct.sourceMarket;
  const isCheapest = market === result.cheapestMarket;

  if (r.error || !r.prices) {
    return `
      <div class="widget__row widget__row--error">
        <span class="widget__market">${LABELS[market]}</span>
        <span class="widget__price widget__price--na">No disponible</span>
      </div>`;
  }

  const effective = r.effectivePrice;
  const label =
    r.prices.priceCard !== null && r.prices.priceCard === effective
      ? "con tarjeta"
      : r.prices.priceSale !== null && r.prices.priceSale === effective
        ? "oferta"
        : "";

  return `
    <div class="widget__row${isCheapest ? " widget__row--cheapest" : ""}${isSource ? " widget__row--source" : ""}">
      <span class="widget__market">${LABELS[market]}${isSource ? " ✓" : ""}${isCheapest ? " 🏆" : ""}</span>
      <span class="widget__price">
        ${effective !== null ? formatCLP(effective) : "—"}
        ${label ? `<span class="widget__tag">${label}</span>` : ""}
      </span>
    </div>`;
}
