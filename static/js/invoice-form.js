const CLIENTS_URL = "/api/clients";
const INVOICES_URL = "/api/invoices";

const form = document.getElementById("invoice-form");
const clientSelect = document.getElementById("client");
const numberInput = document.getElementById("number");
const issueInput = document.getElementById("issue-date");
const dueInput = document.getElementById("due-date");
const paidInput = document.getElementById("paid");
const itemsEl = document.getElementById("items");
const totalEl = document.getElementById("total");
const addItemBtn = document.getElementById("add-item");
const statusEl = document.getElementById("status");
const submitBtn = document.getElementById("submit-btn");
const itemTemplate = document.getElementById("item-template");

const money = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });

/* ---------- dates ---------- */

// Today as YYYY-MM-DD in local time (toISOString would give the UTC date).
function todayLocal() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// "2026-09-02" -> local midnight as an ISO string, e.g. 2026-09-02T04:00:00.000Z
function toIso(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toISOString();
}

function resetDates() {
  issueInput.value = todayLocal();
  dueInput.value = "";
  dueInput.min = issueInput.value;
}

issueInput.addEventListener("change", () => {
  dueInput.min = issueInput.value;
});

/* ---------- clients ---------- */

async function loadClients() {
  try {
    const res = await fetch(CLIENTS_URL);
    if (!res.ok) throw new Error("Request failed");
    const clients = await res.json();

    console.log(clients)

    clientSelect.replaceChildren();

    if (clients.length === 0) {
      clientSelect.add(new Option("No clients yet", ""));
      clientSelect.disabled = true;
      submitBtn.disabled = true;
      showStatus(statusEl, "Add a client before creating an invoice.", "error");
      return;
    }

    clientSelect.add(new Option("Choose a client", ""));
    for (const client of clients) {
      clientSelect.add(new Option(client.name, client.id));
    }
  } catch {
    clientSelect.replaceChildren(new Option("Could not load clients", ""));
    showStatus(statusEl, "Could not load your clients. Refresh the page to try again.", "error");
  }
}

/* ---------- line items ---------- */

function field(row, name) {
  return row.querySelector(`[name="${name}"]`);
}

// Rounded to cents so totals never show floating-point noise.
function lineAmount(row) {
  const qty = parseFloat(field(row, "quantity").value);
  const price = parseFloat(field(row, "unit_price").value);
  if (Number.isNaN(qty) || Number.isNaN(price)) return 0;
  return Math.round(qty * price * 100) / 100;
}

function updateTotals() {
  const rows = itemsEl.querySelectorAll(".item");
  let totalCents = 0;

  rows.forEach((row) => {
    const amount = lineAmount(row);
    row.querySelector(".line-amount").textContent = money.format(amount);
    totalCents += Math.round(amount * 100);
    row.querySelector(".remove").disabled = rows.length === 1;
  });

  totalEl.textContent = money.format(totalCents / 100);
}

function addItem() {
  const row = itemTemplate.content.firstElementChild.cloneNode(true);
  itemsEl.appendChild(row);
  updateTotals();
  return row;
}

itemsEl.addEventListener("input", updateTotals);

itemsEl.addEventListener("click", (event) => {
  const removeBtn = event.target.closest(".remove");
  if (!removeBtn) return;
  removeBtn.closest(".item").remove();
  updateTotals();
});

addItemBtn.addEventListener("click", () => {
  field(addItem(), "description").focus();
});

/* ---------- submit ---------- */

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showStatus(statusEl, "", "error");

  const items = [...itemsEl.querySelectorAll(".item")].map((row) => ({
    description: field(row, "description").value.trim(),
    quantity: parseFloat(field(row, "quantity").value),
    unit_price: parseFloat(field(row, "unit_price").value),
  }));

  if (items.some((item) => !item.description)) {
    showStatus(statusEl, "Give every item a description.", "error");
    return;
  }

  // The server assigns id and user_id (user_id comes from the JWT).
  const invoice = {
    client_id: Number(clientSelect.value),
    number: numberInput.value.trim(),
    issue_date: toIso(issueInput.value),
    due_date: toIso(dueInput.value),
    paid: paidInput.checked,
    items,
    total: items.reduce((sum, i) => sum + Math.round(i.quantity * i.unit_price * 100), 0) / 100,
  };

  submitBtn.disabled = true;
  try {
    const res = await apiFetch(INVOICES_URL, {
      method: "POST",
      body: JSON.stringify(invoice),
    });

    if (!res.ok) {
      showStatus(statusEl, await errorMessage(res, "Could not create the invoice."), "error");
      return;
    }

    showStatus(statusEl, `Invoice ${invoice.number} created.`, "success");
    form.reset();
    itemsEl.replaceChildren();
    addItem();
    resetDates();
    numberInput.focus();
  } catch {
    showStatus(statusEl, "Could not reach the server. Check your connection and try again.", "error");
  } finally {
    submitBtn.disabled = false;
  }
});

/* ---------- init ---------- */

resetDates();
addItem();
loadClients();
