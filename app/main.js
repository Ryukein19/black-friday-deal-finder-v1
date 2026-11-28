// main.js — wires the site together: stats, new-low strip, deal table,
// compare section. No data lives here; it comes from deals.js.

import { DEALS, COMPARE } from "./deals.js";
import { money, renderRows, sortDeals } from "./table.js";
import { readControls, applyFilters, controlsFromUrl, pushUrl } from "./filters.js";

const $ = (id) => document.getElementById(id);

function renderStats() {
  const stores = new Set(DEALS.map((d) => d.store)).size;
  const lows = DEALS.filter((d) => d.signal === "NEW LOW").length;
  const total = DEALS.reduce((s, d) => s + d.save, 0);
  $("stat-deals").textContent = String(DEALS.length);
  $("stat-stores").textContent = String(stores);
  $("stat-lows").textContent = String(lows);
  $("stat-savings").textContent = money(total);
}

function renderLows() {
  const lows = DEALS.filter((d) => d.signal === "NEW LOW");
  $("low-strip").innerHTML = lows.map((d) =>
    '<article class="low-card">'
    + '<span class="store">' + d.store + "</span>"
    + "<h3>" + d.product + "</h3>"
    + '<div class="price-row"><span class="sale">' + money(d.sale) + '</span><span class="usual">' + money(d.usual) + "</span></div>"
    + '<span class="save">' + d.pct + "% off &middot; save " + money(d.save) + "</span>"
    + "<p>" + d.evidence + "</p>"
    + '<a href="' + d.link + '" target="_blank" rel="noopener">View deal &nearr;</a>'
    + "</article>"
  ).join("");
}

function renderCompare() {
  $("compare-grid").innerHTML = COMPARE.map((c) => {
    const best = Math.min(...c.rows.map((r) => r[1]));
    const rows = c.rows.map(([store, price]) => {
      const isBest = price === best;
      const off = Math.round((c.usual - price) / c.usual * 100);
      return "<tr><td>" + store + "</td>"
        + '<td class="num' + (isBest ? " best" : "") + '">' + money(price)
        + (isBest ? '<span class="best-tag">CHEAPEST</span>' : "")
        + "</td>"
        + '<td class="num">' + off + "% off</td></tr>";
    }).join("");
    return '<article class="compare-card"><h3>' + c.product + "</h3>"
      + '<p class="usual-note">Usual price ' + money(c.usual) + " &middot; checked 28 Nov 2026, 11:00 WIB</p>"
      + "<table><thead><tr><th scope=\"col\">Store</th><th scope=\"col\" class=\"num\">Sale price</th><th scope=\"col\" class=\"num\">Discount</th></tr></thead>"
      + "<tbody>" + rows + "</tbody></table></article>";
  }).join("");
}

function refresh() {
  const f = readControls(document);
  const filtered = sortDeals(applyFilters(DEALS, f), f.sort);
  renderRows($("deal-rows"), filtered);
  $("empty").hidden = filtered.length > 0;
  $("count").textContent = "Showing " + filtered.length + " of " + DEALS.length + " deals"
    + (filtered.length ? " · biggest saving on top: " + filtered[0].product + " (" + money(filtered[0].save) + " off)" : "");
  pushUrl(f);
}

function init() {
  renderStats();
  renderLows();
  renderCompare();
  controlsFromUrl(document);
  refresh();
  ["q", "cat", "store", "minpct", "signal", "sort"].forEach((id) => {
    $(id).addEventListener("input", refresh);
    $(id).addEventListener("change", refresh);
  });
  $("reset").addEventListener("click", () => {
    ["q", "cat", "store", "minpct", "signal", "sort"].forEach((id) => { $(id).value = id === "sort" ? "save" : id === "minpct" ? "0" : ""; });
    refresh();
    $("q").focus();
  });
  document.querySelectorAll("thead th[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const key = th.dataset.sort;
      $("sort").value = key === "pct" ? "pct" : key === "sale" ? "price-asc" : key === "usual" ? "price-desc" : "save";
      refresh();
    });
  });
}

init();
