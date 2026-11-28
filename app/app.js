// app.js — wires the finder together: chips, selects, search and sort,
// then re-renders the deal grid on every change.

import { DEALS, COMPARED, CATEGORIES, STORES } from "./deals.js";
import { applyFilters, sortDeals, totalSaving, formatPrice } from "./filters.js";
import { renderDeals, renderCompare, resultLine } from "./render.js";

const state = {
  query: "",
  category: "All",
  store: "All stores",
  minPct: 0,
  signal: "all",
  sort: "save",
};

const grid = document.getElementById("deal-grid");
const emptyNote = document.getElementById("empty");
const line = document.getElementById("result-line");
const searchInput = document.getElementById("search");
const storeSelect = document.getElementById("store-filter");
const discountSelect = document.getElementById("discount-filter");
const signalSelect = document.getElementById("signal-filter");
const sortSelect = document.getElementById("sort");
const chipsBox = document.getElementById("category-chips");

function buildChips() {
  const names = ["All", ...CATEGORIES];
  chipsBox.innerHTML = "";
  for (const name of names) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = name === "All" ? "All categories" : name;
    chip.setAttribute("aria-pressed", String(state.category === name));
    chip.addEventListener("click", () => {
      state.category = name;
      buildChips();
      refresh();
    });
    chipsBox.appendChild(chip);
  }
}

function buildStoreOptions() {
  storeSelect.innerHTML = "";
  for (const store of ["All stores", ...STORES]) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store;
    storeSelect.appendChild(option);
  }
}

function refresh() {
  const filtered = applyFilters(DEALS, state);
  const sorted = sortDeals(filtered, state.sort);
  renderDeals(grid, sorted);
  line.textContent = resultLine(DEALS.length, sorted.length, state);
  emptyNote.hidden = sorted.length !== 0;
}

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  refresh();
});
// Pressing / anywhere on the page jumps to the search box.
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && document.activeElement !== searchInput) {
    event.preventDefault();
    searchInput.focus();
  }
});
storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  refresh();
});
discountSelect.addEventListener("change", () => {
  state.minPct = Number(discountSelect.value);
  refresh();
});
signalSelect.addEventListener("change", () => {
  state.signal = signalSelect.value;
  refresh();
});
sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  refresh();
});

// "New Lows" in the masthead nav jumps to the finder with that filter on.
document.querySelectorAll("[data-nav-newlow]").forEach((link) => {
  link.addEventListener("click", () => {
    state.signal = "NEW LOW";
    signalSelect.value = "NEW LOW";
    refresh();
  });
});

document.getElementById("stat-saved").textContent = formatPrice(totalSaving(DEALS));

buildChips();
buildStoreOptions();
renderCompare(document.getElementById("compare-grid"), COMPARED);
refresh();
