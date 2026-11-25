const params = new URLSearchParams(window.location.search)
const invoiceId = parseInt(params.get("id"))
const $ = id => document.getElementById(id);
const TAX_RATE = 0.15

//call the function to get and render the invoice, then store the invoice for updates
let invoice
renderInvoice().then(result => {
    invoice = result
    update()
})

async function renderInvoice(){
    const [invoice, clients, user] = await Promise.all([
        fetch(`/api/invoice/id?id=${invoiceId}`).then(r => r.json()),
        fetch("/api/clients").then(r => r.json()),
        fetch("/api/user").then(r => r.json()),
    ])
    const client = clients.find(c => c.id === invoice.client_id)

    $("number").textContent = invoice.number;
    $("from").innerHTML = `${user.name}<br>${user.email}<br>${user.address}`;
    $("to").innerHTML = `${client.name}<br>${client.contact}<br>${client.email}<br>${client.address}`;
    $("issued").textContent = ( new Date(invoice.issue_date) ).toLocaleDateString()
    $("due").textContent = ( new Date(invoice.due_date) ).toLocaleDateString()

    $("items").innerHTML = invoice.items.map(i => `
      <tr><td>${i.description}</td><td class="n">${i.quantity}</td><td class="n">${i.unit_price}</td><td class="n">${(i.quantity * i.unit_price)}</td></tr>`).join("");

    const subtotal = invoice.items.reduce((subtotal, item) => subtotal + item.quantity*item.unit_price, 0);
    const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
    const total = subtotal + tax;
    $("totals").innerHTML = `
      <div><span>Subtotal</span><span>${subtotal}</span></div>
      <div><span>Tax (${Math.round(TAX_RATE * 100)}%)</span><span>${tax}</span></div>
      <div class="total"><span id="total-label"></span><span>${total}</span></div>`;

      $("total-label").textContent = invoice.paid ? "Amount paid" : "Amount due";
      $("toggle-paid").textContent = invoice.paid ? "Mark as unpaid" : "Mark as paid";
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

console.log(document.getElementById("toggle-paid"))
$("toggle-paid").addEventListener("click", () => { invoice.paid = !invoice.paid; update(); });
$("print").addEventListener("click", () => window.print());
