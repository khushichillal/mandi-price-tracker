const DATA_URL = "data/mandis.json";

const commodityInput = document.getElementById("commodityInput");
const locationInput = document.getElementById("locationInput");
const searchBtn = document.getElementById("searchBtn");
const resetBtn = document.getElementById("resetBtn");
const resultsBody = document.getElementById("resultsBody");
const helperNote = document.getElementById("helperNote");

let allRecords = [];

function formatPrice(val) {
  const num = Number(val);
  return Number.isFinite(num) ? `₹${num.toLocaleString("en-IN")}` : val || "-";
}

function renderTable(rows, noteText) {
  helperNote.textContent = noteText;

  if (!rows.length) {
    resultsBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-row">
          No matching records in the 12/12/2026 dataset for that commodity/location. Try another crop or clear the location box.
        </td>
      </tr>`;
    return;
  }

  resultsBody.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td><strong>${r.commodity}</strong></td>
        <td>${r.market} <span style="color:#565e4d">(${r.district}, ${r.state})</span></td>
        <td>${r.variety || "-"}</td>
        <td>${formatPrice(r.min_price)}</td>
        <td class="modal-price">${formatPrice(r.modal_price)}</td>
        <td>${formatPrice(r.max_price)}</td>
        <td>${r.arrival_date}</td>
      </tr>`
    )
    .join("");
}

function runSearch() {
  const cropQuery = commodityInput.value.trim().toLowerCase();
  const locQuery = locationInput.value.trim().toLowerCase();

  const matches = allRecords.filter((r) => {
    const cropMatch =
      !cropQuery || String(r.commodity || "").toLowerCase().includes(cropQuery);
    const locMatch =
      !locQuery ||
      [r.district, r.market, r.state]
        .some((field) => String(field || "").toLowerCase().includes(locQuery));
    return cropMatch && locMatch;
  });

  const summary =
    cropQuery || locQuery
      ? `Showing ${matches.length} result(s) for ${cropQuery ? `commodity "${commodityInput.value.trim()}"` : "all commodities"}${locQuery ? ` in "${locationInput.value.trim()}"` : ""}.`
      : `Showing ${Math.min(matches.length, 15)} of ${matches.length} loaded records (12/12/2026). Type a crop or location to search.`;

  renderTable(cropQuery || locQuery ? matches : matches.slice(0, 15), summary);
}

async function init() {
  try {
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    allRecords = Array.isArray(json.records) ? json.records : [];
    runSearch();
  } catch (err) {
    renderTable([], `Could not load ${DATA_URL} (${err.message}). Make sure data/mandis.json exists and run via a local server or GitHub Pages.`);
  }
}

searchBtn.addEventListener("click", runSearch);
commodityInput.addEventListener("input", runSearch);
locationInput.addEventListener("input", runSearch);

resetBtn.addEventListener("click", () => {
  commodityInput.value = "";
  locationInput.value = "";
  runSearch();
});

init();
