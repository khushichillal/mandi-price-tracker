const RESOURCE_URL = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";
const STORAGE_KEY = "agri_vision_mandi_api_key";

const stateInput = document.getElementById("state-input");
const districtInput = document.getElementById("district-input");
const commodityInput = document.getElementById("commodity-input");
const apiKeyInput = document.getElementById("api-key-input");
const fetchBtn = document.getElementById("fetch-btn");
const resetBtn = document.getElementById("reset-btn");
const pricesBody = document.getElementById("prices-body");
const statusMessage = document.getElementById("status-message");
const recordCount = document.getElementById("record-count");
const sourceBadge = document.getElementById("data-source-badge");

let fallbackRecords = [];

async function loadFallbackData() {
  try {
    const res = await fetch("data/mandis.json");
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.records) ? data.records : [];
  } catch {
    return [];
  }
}

function normalizeRecord(item) {
  return {
    commodity: item.commodity || "N/A",
    market: item.market || "N/A",
    district: item.district || "",
    state: item.state || "",
    minPrice: item.min_price ?? "—",
    maxPrice: item.max_price ?? "—",
    modalPrice: item.modal_price ?? "—",
    arrivalDate: item.arrival_date || "—"
  };
}

function filterLocalRecords(records) {
  const s = stateInput.value.trim().toLowerCase();
  const d = districtInput.value.trim().toLowerCase();
  const c = commodityInput.value.trim().toLowerCase();

  return records.filter((row) => {
    const matchState = !s || (row.state || "").toLowerCase().includes(s);
    const matchDistrict = !d || (row.district || "").toLowerCase().includes(d);
    const matchCommodity = !c || (row.commodity || "").toLowerCase().includes(c);
    return matchState && matchDistrict && matchCommodity;
  });
}

function renderRows(records, isLive) {
  const normalized = records.map(normalizeRecord);
  recordCount.textContent = `${normalized.length} ${normalized.length === 1 ? "record" : "records"}`;
  sourceBadge.textContent = isLive ? "Live data.gov.in" : "Sample Data";
  sourceBadge.classList.toggle("live", isLive);

  if (normalized.length === 0) {
    pricesBody.innerHTML = `
      <tr>
        <td colspan="7" class="muted">No mandi records matched your current filters.</td>
      </tr>
    `;
    return;
  }

  pricesBody.innerHTML = normalized
    .map(
      (row) => `
      <tr>
        <td><strong>${escapeHtml(row.commodity)}</strong></td>
        <td>${escapeHtml(row.market)}</td>
        <td>${escapeHtml([row.district, row.state].filter(Boolean).join(", "))}</td>
        <td>${escapeHtml(String(row.minPrice))}</td>
        <td>${escapeHtml(String(row.maxPrice))}</td>
        <td><strong>${escapeHtml(String(row.modalPrice))}</strong></td>
        <td>${escapeHtml(row.arrivalDate)}</td>
      </tr>
    `
    )
    .join("");
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildApiUrl(apiKey) {
  const params = new URLSearchParams({
    "api-key": apiKey,
    format: "json",
    limit: "50",
    offset: "0"
  });

  const stateVal = stateInput.value.trim();
  const districtVal = districtInput.value.trim();
  const commodityVal = commodityInput.value.trim();

  if (stateVal) params.set("filters[state]", stateVal);
  if (districtVal) params.set("filters[district]", districtVal);
  if (commodityVal) params.set("filters[commodity]", commodityVal);

  return `${RESOURCE_URL}?${params.toString()}`;
}

async function handleFetch() {
  const apiKey = apiKeyInput.value.trim();
  if (apiKey) {
    localStorage.setItem(STORAGE_KEY, apiKey);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }

  if (!apiKey) {
    const filtered = filterLocalRecords(fallbackRecords);
    renderRows(filtered, false);
    statusMessage.textContent = "Showing local sample data. Enter a data.gov.in API key to fetch live records.";
    return;
  }

  statusMessage.textContent = "Fetching live mandi prices from data.gov.in...";
  try {
    const response = await fetch(buildApiUrl(apiKey));
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const payload = await response.json();
    const records = Array.isArray(payload.records) ? payload.records : [];
    renderRows(records, true);
    statusMessage.textContent = "Live Agmarknet prices loaded.";
  } catch (err) {
    const filtered = filterLocalRecords(fallbackRecords);
    renderRows(filtered, false);
    statusMessage.textContent = `Live API request failed (${err.message}). Showing local sample data instead.`;
  }
}

function handleReset() {
  stateInput.value = "Karnataka";
  districtInput.value = "";
  commodityInput.value = "";
  const filtered = filterLocalRecords(fallbackRecords);
  renderRows(filtered, false);
  statusMessage.textContent = "Filters reset.";
}

async function init() {
  const savedKey = localStorage.getItem(STORAGE_KEY);
  if (savedKey) {
    apiKeyInput.value = savedKey;
  }
  fallbackRecords = await loadFallbackData();
  if (savedKey) {
    await handleFetch();
  } else {
    renderRows(filterLocalRecords(fallbackRecords), false);
  }
}

fetchBtn.addEventListener("click", handleFetch);
resetBtn.addEventListener("click", handleReset);
init();
