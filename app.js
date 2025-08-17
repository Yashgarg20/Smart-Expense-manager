/* =========================
   Smart Expense Manager — app.js
   ========================= */

/* ---------- Elements ---------- */
const form = document.getElementById("expenseForm");
const listEl = document.getElementById("expenseList");
const totalEl = document.getElementById("total");
const monthTotalEl = document.getElementById("monthTotal");
const searchInput = document.getElementById("search");
const filterCategory = document.getElementById("filterCategory");
const startDateEl = document.getElementById("startDate");
const endDateEl = document.getElementById("endDate");
const applyDateFilterBtn = document.getElementById("applyDateFilter");
const clearFiltersBtn = document.getElementById("clearFilters");

const exportBtn = document.getElementById("exportCSV");
const importBtn = document.getElementById("importCSV");
const csvFileInput = document.getElementById("csvFile");

const themeToggle = document.getElementById("themeToggle");
const budgetGoalEl = document.getElementById("budgetGoal");
const saveBudgetBtn = document.getElementById("saveBudget");
const budgetStatusEl = document.getElementById("budgetStatus");
const emptyState = document.getElementById("emptyState");

const receiptInput = document.getElementById("receipt");
const thumbPreview = document.getElementById("thumbPreview");

/* Lightbox */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");

/* ---------- State ---------- */
let expenses = JSON.parse(localStorage.getItem("expenses_v2") || "[]");
let budgetGoal = parseFloat(localStorage.getItem("budgetGoal") || "0");
const today = new Date().toISOString().slice(0, 10);

/* ---------- Init ---------- */
document.getElementById("date").value = today;
if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");
if (budgetGoal) budgetGoalEl.value = budgetGoal;

/* ---------- Utils ---------- */
const INR = (n) =>
  "₹" + (Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const sameMonth = (iso, m, y) => {
  const d = new Date(iso);
  return d.getMonth() === m && d.getFullYear() === y;
};

const save = () => localStorage.setItem("expenses_v2", JSON.stringify(expenses));

async function fileToDataURL(file) {
  if (!file) return "";
  const reader = new FileReader();
  const dataUrl = await new Promise((res) => {
    reader.onload = () => res(reader.result);
    reader.readAsDataURL(file);
  });

  const img = new Image();
  img.src = dataUrl;
  await img.decode();

  const MAX = 900;
  const scale = Math.min(1, MAX / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

/* ---------- Form ---------- */
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("title").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  const date = document.getElementById("date").value;
  const category = document.getElementById("category").value;
  const editingId = form.dataset.editingId;

  if (!title || !amount || amount <= 0 || !date || !category)
    return alert("Please fill all fields with valid data.");

  let receiptDataUrl = "";
  if (receiptInput.files && receiptInput.files[0]) {
    try {
      receiptDataUrl = await fileToDataURL(receiptInput.files[0]);
    } catch {
      receiptDataUrl = "";
    }
  }

  if (editingId) {
    // Update existing
    const idx = expenses.findIndex(e => e.id === editingId);
    if (idx > -1) {
      expenses[idx] = { ...expenses[idx], title, amount, date, category, receipt: receiptDataUrl || expenses[idx].receipt };
    }
    delete form.dataset.editingId;
  } else {
    // Add new
    expenses.unshift({
      id: crypto.randomUUID?.() || String(Date.now() + Math.random()),
      title,
      amount,
      date,
      category,
      receipt: receiptDataUrl,
    });
  }

  save();
  form.reset();
  document.getElementById("date").value = today;
  thumbPreview.style.backgroundImage = "";
  render();
});

document.getElementById("resetForm").addEventListener("click", () => {
  thumbPreview.style.backgroundImage = "";
  delete form.dataset.editingId;
});

receiptInput.addEventListener("change", async () => {
  const f = receiptInput.files?.[0];
  if (!f) return (thumbPreview.style.backgroundImage = "");
  const previewUrl = await fileToDataURL(f);
  thumbPreview.style.backgroundImage = `url('${previewUrl}')`;
});

/* ---------- Filters & UI ---------- */
searchInput.addEventListener("input", render);
filterCategory.addEventListener("change", render);
applyDateFilterBtn.addEventListener("click", render);
clearFiltersBtn.addEventListener("click", () => {
  searchInput.value = "";
  filterCategory.value = "";
  startDateEl.value = "";
  endDateEl.value = "";
  render();
});

saveBudgetBtn.addEventListener("click", () => {
  budgetGoal = parseFloat(budgetGoalEl.value || "0");
  localStorage.setItem("budgetGoal", String(budgetGoal || 0));
  render();
});

/* ---------- Theme ---------- */
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
});

/* ---------- Export CSV ---------- */
exportBtn.addEventListener("click", () => {
  let csv = "Title,Amount,Date,Category\n";
  expenses.forEach((e) => {
    const row = [
      `"${String(e.title).replace(/"/g, '""')}"`,
      e.amount,
      e.date,
      `"${String(e.category).replace(/"/g, '""')}"`,
    ].join(",");
    csv += row + "\n";
  });
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: "expenses.csv" });
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

/* ---------- Import CSV ---------- */
importBtn.addEventListener("click", () => csvFileInput.click());

csvFileInput.addEventListener("change", () => {
  const file = csvFileInput.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target.result;
    const lines = text.trim().split(/\r?\n/);
    if (lines.length <= 1) return;

    for (let i = 1; i < lines.length; i++) {
      const row = parseCsvLine(lines[i]);
      if (!row) continue;
      const [title, amountStr, date, category] = row;
      const amount = parseFloat(amountStr);
      if (!title || !amount || !date || !category) continue;

      expenses.unshift({
        id: crypto.randomUUID?.() || String(Date.now() + Math.random()),
        title: title.trim(),
        amount: amount,
        date: date.trim(),
        category: category.trim(),
        receipt: "",
      });
    }
    save();
    render();
    csvFileInput.value = "";
  };
  reader.readAsText(file);
});

function parseCsvLine(line) {
  const result = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];

    if (ch === '"' && line[i + 1] === '"') {
      cur += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  if (result.length < 4) return null;
  return result.slice(0, 4);
}

/* ---------- Render ---------- */
function render() {
  const q = searchInput.value.trim().toLowerCase();
  const cat = filterCategory.value;
  const start = startDateEl.value;
  const end = endDateEl.value;

  const filtered = expenses.filter((e) => {
    let ok = true;
    if (q) ok = ok && e.title.toLowerCase().includes(q);
    if (cat) ok = ok && e.category === cat;
    if (start) ok = ok && e.date >= start;
    if (end) ok = ok && e.date <= end;
    return ok;
  });

  listEl.innerHTML = filtered
    .map(
      (e) => `
    <li class="item">
      <div class="thumb" role="button" ${
        e.receipt
          ? `style="background-image:url('${e.receipt}')" title="View receipt" data-img="${e.receipt}" data-caption="${escapeHtml(
              `${e.title} — ${INR(e.amount)}`
            )}"`
          : `title="No receipt"`
      }></div>
      <div class="meta">
        <span class="title">${escapeHtml(e.title)}</span>
        <span class="badge">${escapeHtml(e.category)}</span>
        <span class="badge">${escapeHtml(e.date)}</span>
      </div>
      <div class="item-actions">
        <span class="amount">${INR(e.amount)}</span>
        <button class="icon-btn" title="Edit" data-edit="${e.id}">✏️</button>
        <button class="icon-btn" title="Delete" data-del="${e.id}">🗑️</button>
      </div>
    </li>`
    )
    .join("");

  emptyState.style.display = filtered.length ? "none" : "flex";

  listEl.querySelectorAll("[data-img]").forEach((el) => {
    el.addEventListener("click", () =>
      openLightbox(el.dataset.img, unescapeHtml(el.dataset.caption || ""))
    );
  });

  listEl.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.del;
      expenses = expenses.filter((x) => x.id !== id);
      save();
      render();
    });
  });

  listEl.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const exp = expenses.find((x) => x.id === btn.dataset.edit);
      if (!exp) return;
      document.getElementById("title").value = exp.title;
      document.getElementById("amount").value = exp.amount;
      document.getElementById("date").value = exp.date;
      document.getElementById("category").value = exp.category;
      if (exp.receipt) thumbPreview.style.backgroundImage = `url('${exp.receipt}')`;
      form.dataset.editingId = exp.id; // mark as editing
    });
  });

  const total = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  totalEl.textContent = INR(total);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthTotal = expenses
    .filter((e) => sameMonth(e.date, currentMonth, currentYear))
    .reduce((s, e) => s + Number(e.amount || 0), 0);
  monthTotalEl.textContent = INR(monthTotal);

  if (budgetGoal && monthTotal > budgetGoal) {
    budgetStatusEl.textContent = `⚠ Exceeded by ${INR(monthTotal - budgetGoal)}`;
    budgetStatusEl.style.color = "var(--danger)";
  } else if (budgetGoal) {
    budgetStatusEl.textContent = `${INR(budgetGoal - monthTotal)} remaining`;
    budgetStatusEl.style.color = "inherit";
  } else {
    budgetStatusEl.textContent = "—";
    budgetStatusEl.style.color = "inherit";
  }

  updateCharts();
}

/* ---------- Lightbox ---------- */
function openLightbox(src, caption = "") {
  lightboxImg.src = src;
  lightboxCaption.textContent = caption;
  lightbox.setAttribute("aria-hidden", "false");
}
function closeLightbox() {
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImg.src = "";
  lightboxCaption.textContent = "";
}
lightboxClose.addEventListener("click", closeLightbox);
lightboxCloseBtn.addEventListener("click", closeLightbox);

/* ---------- Charts ---------- */
function updateCharts() {
  const css = getComputedStyle(document.body);
  const textColor = css.getPropertyValue("--text").trim() || "#111";
  const mutedColor = css.getPropertyValue("--muted").trim() || "#666";
  const brandColor = css.getPropertyValue("--brand").trim() || "#2563eb";

  const categories = ["Food", "Travel", "Shopping", "Bills", "Other"];

  if (expenses.length === 0) {
    if (window.categoryChart) window.categoryChart.destroy();
    if (window.monthlyChart) window.monthlyChart.destroy();
    return;
  }

  const latestDate = new Date(Math.max(...expenses.map(e => new Date(e.date))));
  const latestMonth = latestDate.getMonth();
  const latestYear = latestDate.getFullYear();

  const monthExpenses = expenses.filter((e) => sameMonth(e.date, latestMonth, latestYear));
  const catData = categories.map((cat) =>
    monthExpenses.filter((e) => e.category === cat).reduce((s, e) => s + Number(e.amount || 0), 0)
  );

  if (window.categoryChart) window.categoryChart.destroy();
  window.categoryChart = new Chart(document.getElementById("categoryChart"), {
    type: "pie",
    data: { labels: categories, datasets: [{ data: catData }] },
    options: {
      plugins: {
        legend: { labels: { color: textColor } },
        tooltip: { bodyColor: textColor, titleColor: textColor }
      }
    },
  });

  const monthlyData = Array(12).fill(0);
  expenses.forEach((e) => {
    const d = new Date(e.date);
    if (!isNaN(d)) monthlyData[d.getMonth()] += Number(e.amount || 0);
  });

  if (window.monthlyChart) window.monthlyChart.destroy();
  window.monthlyChart = new Chart(document.getElementById("monthlyChart"), {
    type: "bar",
    data: {
      labels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
      datasets: [{ label: "₹ Spent", data: monthlyData, backgroundColor: brandColor }],
    },
    options: {
      scales: {
        x: { ticks: { color: mutedColor }, grid: { color: "transparent" } },
        y: { ticks: { color: mutedColor }, grid: { color: "rgba(0,0,0,0.06)" } },
      },
      plugins: { legend: { labels: { color: textColor } } },
    },
  });
}

/* ---------- Security helpers ---------- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
function unescapeHtml(str) {
  return String(str)
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
}

/* ---------- Start ---------- */
render();
