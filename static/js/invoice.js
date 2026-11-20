const params = new URLSearchParams(window.location.search)
const invoiceId = parseInt(params.get("id"))
console.log(invoiceId)

async function renderInvoice(){
    const invoice = await fetch(`/api/invoice/id?id=${invoiceId}`)
    console.log(invoice)

    const $ = id => document.getElementById(id);
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const money = n => new Intl.NumberFormat("en-CA", { style: "currency", currency: invoice.currency }).format(n);
    const date = s => new Date(s + "T12:00:00").toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" });

    $("number").textContent = invoice.number;
    $("from").innerHTML = "TEMP DATA";
    $("to").innerHTML = "ADDRESS_DATA";
    $("issued").textContent = invoice.issue_date
    $("due").textContent = invoice.due_date

    $("items").innerHTML = invoice.items.map(i => `
      <tr><td>${esc(i.desc)}</td><td class="n">${i.qty}</td><td class="n">${money(i.rate)}</td><td class="n">${money(i.qty * i.rate)}</td></tr>`).join("");

    const subtotal = invoice.items.reduce((s, i) => s + i.qty * i.rate, 0);
    const taxable = subtotal - invoice.discount;
    const tax = Math.round(taxable * invoice.taxRate * 100) / 100;
    const total = taxable + tax;
    $("totals").innerHTML = `
      <div><span>Subtotal</span><span>${money(subtotal)}</span></div>
      <div><span>Discount</span><span>−${money(invoice.discount)}</span></div>
      <div><span>Tax (${Math.round(invoice.taxRate * 100)}%)</span><span>${money(tax)}</span></div>
      <div class="total"><span id="total-label"></span><span>${money(total)}</span></div>`;

    $("pay").textContent = invoice.pay;
    $("notes").textContent = invoice.notes;
}

renderInvoice()

function update() {
  const days = Math.ceil((new Date(invoice.due + "T23:59:59") - new Date()) / 86400000);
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
update();
