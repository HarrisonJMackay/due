const params = new URLSearchParams(window.location.search)
const invoiceId = parseInt(params.get("id"))
const $ = id => document.getElementById(id);
// Quebec sales taxes: both are charged on the subtotal (QST is not compounded on GST)
const GST_RATE = 0.05
const QST_RATE = 0.09975
const round2 = n => Math.round(n * 100) / 100
const money = n => n.toLocaleString("en-CA", { style: "currency", currency: "CAD" })
// Portion of earned income to set aside for income tax (federal + provincial + QPP).
// This is an estimate only, will eventually implement the option to set this or estimate it based on income.
const INCOME_TAX_WITHHOLD_RATE = 0.30

//call the function to get and render the invoice, then store the invoice for updates
let invoice
renderInvoice().then(result => {
    invoice = result
    update()
}).catch(err => console.error(err))

// Escape user-entered text before putting it into innerHTML
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))
// 0.09975 -> "9.975%"
const pct = r => `${+(r * 100).toFixed(3)}%`

async function renderInvoice(){
    const [invoiceRes, clients, user] = await Promise.all([
        fetch(`/api/invoice/id?id=${invoiceId}`),
        fetch("/api/clients").then(r => r.json()),
        fetch("/api/user").then(r => r.json()),
    ])
    if (!invoiceRes.ok) {
        $("number").textContent = "Invoice not found";
        throw new Error(`Invoice ${invoiceId} not found`);
    }
    const invoice = await invoiceRes.json()
    const client = clients.find(c => c.id === invoice.client_id)
    if (!client) {
        $("number").textContent = "Client not found for this invoice";
        throw new Error(`Client ${invoice.client_id} not found`);
    }

    $("number").textContent = invoice.number;
    $("from").innerHTML = [user.name, user.email, user.address].map(esc).join("<br>");
    $("to").innerHTML = [client.name, client.contact, client.email, client.address].map(esc).join("<br>");
    $("issued").textContent = ( new Date(invoice.issue_date) ).toLocaleDateString()
    $("due").textContent = ( new Date(invoice.due_date) ).toLocaleDateString()

    $("items").innerHTML = invoice.items.map(i => `
      <tr><td>${esc(i.description)}</td><td class="n">${i.quantity}</td><td class="n">${money(i.unit_price)}</td><td class="n">${money(i.quantity * i.unit_price)}</td></tr>`).join("");

    const subtotal = round2(invoice.items.reduce((subtotal, item) => subtotal + item.quantity*item.unit_price, 0));
    const gst = round2(subtotal * GST_RATE);
    const qst = round2(subtotal * QST_RATE);
    const total = round2(subtotal + gst + qst);
    $("totals").innerHTML = `
      <div><span>Subtotal</span><span>${money(subtotal)}</span></div>
      <div><span>GST / TPS (${pct(GST_RATE)})</span><span>${money(gst)}</span></div>
      <div><span>QST / TVQ (${pct(QST_RATE)})</span><span>${money(qst)}</span></div>
      <div class="total"><span id="total-label"></span><span>${money(total)}</span></div>`;

    // Income tax is owed on earnings (subtotal), not on the sales tax collected
    const withhold = round2(subtotal * INCOME_TAX_WITHHOLD_RATE);
    $("withholding").innerHTML = `
      <div class="label">Set aside for income tax</div>
      <div class="amount">${money(withhold)}</div>
      <div class="note">${Math.round(INCOME_TAX_WITHHOLD_RATE * 100)}% of the ${money(subtotal)} subtotal (estimate, before sales tax)</div>`;

    return invoice
}


function update() {
  const days = Math.ceil((new Date(invoice.due_date) - new Date()) / 86400000);
  const s = $("status");
  if (invoice.paid) {
    s.dataset.status = "paid";
    s.textContent = "Paid";
  } else if (days < 0) {
    s.dataset.status = "overdue";
    s.textContent = "Overdue by " + Math.abs(days) + (Math.abs(days) === 1 ? " day" : " days");
  } else {
    s.dataset.status = "pending";
    s.textContent = days === 0 ? "Due today" : "Due in " + days + (days === 1 ? " day" : " days");
  }
  $("total-label").textContent = invoice.paid ? "Amount paid" : "Amount due";
  $("toggle-paid").textContent = invoice.paid ? "Mark as unpaid" : "Mark as paid";
}

$("toggle-paid").addEventListener("click", () => { invoice.paid = !invoice.paid; update(); });
$("print").addEventListener("click", () => window.print());

$("delete").addEventListener("click", async () => {
  if (!confirm(`Delete invoice ${invoice?.number ?? ""}? This can't be undone.`)) return;

  const res = await fetch(`/api/invoices/${invoiceId}`, { method: "DELETE" });
  if (!res.ok) {
    alert("Could not delete the invoice.");
    return;
  }
  window.location.href = "/dashboard";
});
