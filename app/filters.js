// filters.js — the finder's search, filter and sort rules.
// Pure functions over the deal list, so each rule can be checked alone.

export function formatPrice(n) {
  const parts = n.toFixed(2).split(".");
  return "$" + Number(parts[0]).toLocaleString("en-US") + "." + parts[1];
}

// A deal matches the search box when the query appears in its product,
// store, category or tag. Empty query matches everything.
export function matchesQuery(deal, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = [deal.name, deal.store, deal.category, deal.tag, deal.signal]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}

export function matchesCategory(deal, category) {
  return category === "All" || deal.category === category;
}

export function matchesStore(deal, store) {
  return store === "All stores" || deal.store === store;
}

export function matchesDiscount(deal, minPct) {
  return deal.pct >= minPct;
}

export function matchesSignal(deal, signal) {
  return signal === "all" || deal.signal === signal;
}

export function applyFilters(deals, state) {
  return deals.filter(
    (d) =>
      matchesQuery(d, state.query) &&
      matchesCategory(d, state.category) &&
      matchesStore(d, state.store) &&
      matchesDiscount(d, state.minPct) &&
      matchesSignal(d, state.signal),
  );
}

const SIGNAL_RANK = { "NEW LOW": 0, STRONG: 1, ROUTINE: 2 };

export function sortDeals(deals, key) {
  const list = [...deals];
  switch (key) {
    case "pct":
      return list.sort((a, b) => b.pct - a.pct || b.save - a.save);
    case "price-asc":
      return list.sort((a, b) => a.sale - b.sale);
    case "price-desc":
      return list.sort((a, b) => b.sale - a.sale);
    case "newlow":
      return list.sort(
        (a, b) => SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal] || b.pct - a.pct,
      );
    case "save":
    default:
      return list.sort((a, b) => b.save - a.save);
  }
}

// Total saving if a shopper bought one of every deal in the list.
export function totalSaving(deals) {
  return deals.reduce((sum, d) => sum + d.save, 0);
}
