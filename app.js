"use strict";
const KEY = "paisa.v1";
const $ = id => document.getElementById(id);
let state = load();

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || { items: [], budget: 0 }; }
  catch { return { items: [], budget: 0 }; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
const today = () => new Date().toISOString().slice(0, 10);
const inr = n => Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function render() {
  const month = $("monthPick").value;
  const items = state.items.filter(i => i.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const total = items.reduce((s, i) => s + i.amount, 0);
  $("total").textContent = inr(total);

  if (state.budget > 0) {
    const left = state.budget - total;
    $("budgetLine").textContent = left >= 0 ? `₹${inr(left)} left of ₹${inr(state.budget)}` : `₹${inr(-left)} over your ₹${inr(state.budget)} budget`;
    const f = $("meterFill");
    f.style.width = Math.min(100, total / state.budget * 100) + "%";
    f.classList.toggle("over", left < 0);
  } else { $("budgetLine").textContent = "No budget set"; $("meterFill").style.width = "0"; }

  const byCat = {};
  items.forEach(i => byCat[i.category] = (byCat[i.category] || 0) + i.amount);
  const max = Math.max(1, ...Object.values(byCat));
  $("cats").innerHTML = Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) =>
    `<li><span>${esc(c)}</span><div class="bar"><i style="width:${v / max * 100}%"></i></div><b>₹${inr(v)}</b></li>`).join("")
    || '<li class="empty">Nothing this month yet.</li>';

  $("list").innerHTML = items.map(i =>
    `<li><div class="m"><b>${esc(i.note || i.category)}</b><small>${esc(i.category)} · ${i.date}</small></div>
     <span class="amt">₹${inr(i.amount)}</span><button data-id="${i.id}" aria-label="Delete expense">Delete</button></li>`).join("")
    || '<li class="empty">Add your first expense above.</li>';
}

$("add").onclick = () => {
  const amount = parseFloat($("amount").value);
  if (!(amount > 0)) { $("err").textContent = "Enter an amount greater than 0."; return; }
  if (!$("date").value) { $("err").textContent = "Pick a date."; return; }
  $("err").textContent = "";
  state.items.push({ id: Date.now().toString(36), amount, category: $("category").value, note: $("note").value.trim(), date: $("date").value });
  save();
  $("amount").value = ""; $("note").value = "";
  $("monthPick").value = $("date").value.slice(0, 7);
  render();
};
$("list").onclick = e => {
  const id = e.target.dataset.id;
  if (id) { state.items = state.items.filter(i => i.id !== id); save(); render(); }
};
$("setBudget").onclick = () => {
  const v = parseFloat(prompt("Monthly budget in ₹ (0 to clear):", state.budget || ""));
  if (!isNaN(v) && v >= 0) { state.budget = v; save(); render(); }
};
$("export").onclick = () => {
  const rows = ["date,category,note,amount", ...state.items.map(i => `${i.date},${i.category},"${i.note.replace(/"/g, '""')}",${i.amount}`)];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
  a.download = "expenses.csv"; a.click(); URL.revokeObjectURL(a.href);
};
$("monthPick").onchange = render;

// Online / offline indicator
function net() { const on = navigator.onLine; $("net").textContent = on ? "Online" : "Offline – saved on device"; $("net").classList.toggle("off", !on); }
addEventListener("online", net); addEventListener("offline", net);

// Install prompt
let deferred;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; $("install").hidden = false; });
$("install").onclick = async () => { deferred.prompt(); await deferred.userChoice; deferred = null; $("install").hidden = true; };

// Service worker
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js"));

$("date").value = today();
$("monthPick").value = today().slice(0, 7);
net(); render();
