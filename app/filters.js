// filters.js — search + category/store/discount/verdict filters, and the
// URL query string that deep-links a filtered view (e.g. ?cat=Tech&min=50).

export function readControls(doc) {
  return {
    q: doc.getElementById("q").value.trim().toLowerCase(),
    cat: doc.getElementById("cat").value,
    store: doc.getElementById("store").value,
    minpct: Number(doc.getElementById("minpct").value || 0),
    signal: doc.getElementById("signal").value,
    sort: doc.getElementById("sort").value,
  };
}

export function applyFilters(deals, f) {
  return deals.filter((d) => {
    if (f.cat && d.cat !== f.cat) return false;
    if (f.store && d.store !== f.store) return false;
    if (d.pct < f.minpct) return false;
    if (f.signal && d.signal !== f.signal) return false;
    if (f.q) {
      const hay = (d.product + " " + d.detail + " " + d.store + " " + d.cat + " " + d.evidence).toLowerCase();
      if (!hay.includes(f.q)) return false;
    }
    return true;
  });
}

// Fill the controls from the URL (?q=&cat=&store=&min=&signal=&sort=) so a
// shared link re-opens the same filtered table.
export function controlsFromUrl(doc) {
  const p = new URLSearchParams(window.location.search);
  const set = (id, key) => {
    const v = p.get(key);
    if (v !== null) doc.getElementById(id).value = v;
  };
  set("q", "q"); set("cat", "cat"); set("store", "store");
  set("minpct", "min"); set("signal", "signal"); set("sort", "sort");
}

// Push the current filters into the URL without reloading, so the view is
// shareable and the back button still works.
export function pushUrl(f) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.cat) p.set("cat", f.cat);
  if (f.store) p.set("store", f.store);
  if (f.minpct) p.set("min", String(f.minpct));
  if (f.signal) p.set("signal", f.signal);
  if (f.sort && f.sort !== "save") p.set("sort", f.sort);
  const url = p.toString() ? "?" + p.toString() : window.location.pathname;
  window.history.replaceState(null, "", url);
}
