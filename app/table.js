// table.js — turns a list of deals into the comparison table rows.
// One job: render + sort. Filtering lives in filters.js.

import { CHECKED_LABEL } from "./deals.js";

export function money(n) {
  const [i, d] = n.toFixed(2).split(".");
  return "$" + Number(i).toLocaleString("en-US") + (d === "00" ? "" : "." + d);
}

function badge(signal) {
  if (signal === "NEW LOW") return '<span class="badge low">NEW LOW</span>';
  if (signal === "STRONG") return '<span class="badge strong">STRONG</span>';
  return '<span class="badge routine">ROUTINE</span>';
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderRows(tbody, deals) {
  tbody.innerHTML = deals.map((d) => {
    const pctLabel = d.id === "B4" ? d.pct + "%*" : d.pct + "%";
    return "<tr>"
      + '<td data-label="Product"><span class="prod">' + escapeHtml(d.product) + "</span>"
      + '<span class="sub">' + escapeHtml(d.cat) + " &middot; " + escapeHtml(d.detail) + "</span>"
      + '<span class="sub">' + escapeHtml(d.evidence) + "</span></td>"
      + '<td data-label="Store">' + escapeHtml(d.store) + "</td>"
      + '<td class="num" data-label="Sale"><span class="sale">' + money(d.sale) + "</span></td>"
      + '<td class="num" data-label="Usual"><span class="usual">' + money(d.usual) + "</span></td>"
      + '<td class="num" data-label="Off"><span class="pct">' + pctLabel + "</span></td>"
      + '<td class="num" data-label="You save"><span class="save">' + money(d.save) + "</span></td>"
      + '<td data-label="Verdict">' + badge(d.signal) + "</td>"
      + '<td data-label="Checked · source"><span class="src"><strong>' + CHECKED_LABEL + "</strong><br>" + escapeHtml(d.source) + "</span></td>"
      + '<td data-label="Store link"><a class="deal-link" href="' + escapeHtml(d.link) + '" target="_blank" rel="noopener">View deal &nearr;</a></td>'
      + "</tr>";
  }).join("");
}

// Sort keys: save = biggest dollar saving first, pct = biggest % first,
// price-asc / price-desc = sale price. Ties break by bigger saving, then name.
export function sortDeals(deals, key) {
  const list = [...deals];
  const bySave = (a, b) => b.save - a.save || a.product.localeCompare(b.product);
  if (key === "pct") list.sort((a, b) => b.pct - a.pct || bySave(a, b));
  else if (key === "price-asc") list.sort((a, b) => a.sale - b.sale || bySave(a, b));
  else if (key === "price-desc") list.sort((a, b) => b.sale - a.sale || bySave(a, b));
  else if (key === "sale") list.sort((a, b) => a.sale - b.sale || bySave(a, b));
  else if (key === "usual") list.sort((a, b) => b.usual - a.usual || bySave(a, b));
  else list.sort(bySave);
  return list;
}
