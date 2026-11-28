// render.js — turns deals and comparisons into page HTML.
// Every card carries the product, store, sale and usual price, discount,
// saving, verdict, evidence, action, check time and source link.

import { CHECKED_SHORT } from "./deals.js";
import { formatPrice } from "./filters.js";

const SIGNAL_LABEL = {
  "NEW LOW": "New low",
  STRONG: "Strong deal",
  ROUTINE: "Routine deal",
};

const SIGNAL_CLASS = {
  "NEW LOW": "sig-newlow",
  STRONG: "sig-strong",
  ROUTINE: "sig-routine",
};

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function dealCard(deal) {
  const usualLabel = deal.valueNote
    ? `valued at ${formatPrice(deal.usual)}`
    : `was ${formatPrice(deal.usual)}`;
  return `<article class="deal" data-id="${escapeHtml(deal.id)}">
    <div class="deal-top">
      <span class="deal-cat">${escapeHtml(deal.category)} &middot; ${escapeHtml(deal.tag)}</span>
      <span class="sig ${SIGNAL_CLASS[deal.signal]}">${escapeHtml(SIGNAL_LABEL[deal.signal])}</span>
    </div>
    <h3>${escapeHtml(deal.name)}</h3>
    <p class="deal-store">${escapeHtml(deal.store)} <span>&middot; ${escapeHtml(deal.ends)}</span></p>
    <p class="deal-prices">
      <span class="deal-sale">${formatPrice(deal.sale)}</span>
      <span class="deal-usual">${usualLabel}</span>
      <span class="deal-pct">&minus;${deal.pct}%</span>
    </p>
    <p class="deal-save">You save <strong>${formatPrice(deal.save)}</strong></p>
    <p class="deal-evidence">${escapeHtml(deal.evidence)}</p>
    <p class="deal-action">${escapeHtml(deal.action)}</p>
    <p class="deal-meta">Checked ${CHECKED_SHORT} &middot; Source: <a href="${escapeHtml(deal.link)}" target="_blank" rel="noopener">${escapeHtml(deal.source)}</a></p>
    <a class="deal-link" href="${escapeHtml(deal.link)}" target="_blank" rel="noopener">Shop at ${escapeHtml(deal.store)} &nearr;</a>
  </article>`;
}

export function renderDeals(grid, deals) {
  grid.innerHTML = deals.map(dealCard).join("");
}

export function compareCard(item) {
  const cheapest = Math.min(...item.rows.map((r) => r.price));
  const rows = item.rows
    .map((r) => {
      const best = r.price === cheapest;
      return `<tr${best ? ' class="best"' : ""}>
        <td>${escapeHtml(r.store)}${best ? '<span class="best-tag">Best</span>' : ""}</td>
        <td>${formatPrice(r.price)}</td>
      </tr>`;
    })
    .join("");
  return `<article class="compare-card">
    <h3>${escapeHtml(item.name)}</h3>
    <p class="compare-usual">Usual price ${formatPrice(item.usual)}</p>
    <table>
      <thead><tr><th>Store</th><th>Sale price</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="compare-note">${escapeHtml(item.note)}</p>
  </article>`;
}

export function renderCompare(grid, items) {
  grid.innerHTML = items.map(compareCard).join("");
}

export function resultLine(total, shown, state) {
  const bits = [];
  if (state.category !== "All") bits.push(state.category);
  if (state.store !== "All stores") bits.push(state.store);
  if (state.minPct > 0) bits.push(`${state.minPct}% off or more`);
  if (state.signal !== "all") bits.push(`${state.signal.toLowerCase()} deals`);
  if (state.query.trim()) bits.push(`matching \u201c${state.query.trim()}\u201d`);
  const scope = bits.length ? ` — ${bits.join(" · ")}` : "";
  return `Showing ${shown} of ${total} deals${scope}.`;
}
