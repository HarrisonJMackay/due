const container = document.getElementById('container')
const clientContainer = document.getElementById('client-container')
const invoiceContainer = document.getElementById('invoice-container')

//new client and invoice button functionality
const newClient = document.getElementById("new-client")
newClient.addEventListener('click', () => window.location.href = '/new_client')
const newInvoice = document.getElementById("new-invoice")
newInvoice.addEventListener('click', () => window.location.href = '/new_invoice')

//remove the selected client (and their invoices)
const removeClient = document.getElementById("remove-client")
removeClient.addEventListener('click', async () => {
    const active = clientContainer.querySelector('.active-client')
    if (!active) return

    if (!confirm(`Remove ${active.textContent}? This also deletes all of their invoices.`)) return

    const result = await fetch(`/api/clients/${active.id}`, { method: 'DELETE' })
    if (!result.ok) {
        alert('Could not remove the client.')
        return
    }

    removeClient.disabled = true
    loadClients()
})

async function loadInvoices(clientId) {
    const result = await fetch(`api/invoices?client_id=${clientId}`)
    const invoices = await result.json()

    invoiceContainer.replaceChildren();

    invoices.forEach(invoice => {
        const node = renderInvoiceCard(invoice)
        node.firstElementChild.addEventListener('click', () => { renderInvoice(invoice) })
        invoiceContainer.append(node)
    })
}

function renderInvoice(invoice){
    window.location.href = `/invoice?id=${invoice.id}`
}

function renderInvoiceCard(invoice){
    const node = document.getElementById("invoice-template").content.cloneNode(true)
    const data = node.querySelectorAll("[data-field]")

    data.forEach( e => {
        const dataType = e.getAttribute("data-field")

        if (dataType === "issue_date" || dataType === "due_date"){
            e.textContent = (new Date(invoice[dataType])).toLocaleDateString()
        }else{
            e.textContent = invoice[dataType] 
        }

        //TODO Format the amount box properly
        
    })
    
    const statusString = invoice.paid? "paid":"pending"
    node.querySelector('[data-field="status"]').dataset.status = statusString;
    node.querySelector('[data-field="status"]').textContent = statusString;
    
    return node
}

async function loadClients() {
    const result = await fetch("api/clients");
    const clients = await result.json()

    clientContainer.replaceChildren()    
    invoiceContainer.replaceChildren()

    const clientList = []

    //Build the elements from the server data
    clients.forEach(client => {
        const clientElement = document.createElement('button')
        clientElement.type = 'button'
        clientElement.id = client.id
        clientElement.classList.add("client-tab")
        clientElement.textContent = client.name
        clientElement.addEventListener('click', (event) => {
            changeClientTab(event)
            loadInvoices(client.id)
        })
        clientList.push(clientElement)
    } )

    clientList.forEach(element => {clientContainer.append(element)})
    console.log(clientList)

}

function changeClientTab(event){
    const clients = clientContainer.childNodes

    clients.forEach(client => {
        client.classList.remove("active-client")
    })

    event.currentTarget.classList.add("active-client")
    removeClient.disabled = false
}

loadClients()


