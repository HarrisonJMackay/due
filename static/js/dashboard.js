const container = document.getElementById('container')
const selector = document.getElementById("title")
selector.addEventListener('click', loadClients)

async function loadInvoices(clientId) {
    const result = await fetch(`api/invoices?client_id=${clientId}`)
    const invoices = await result.json()

    container.replaceChildren();

    invoices.forEach(invoice => {
        const node = renderInvoice(invoice)

        container.append(node)
    })
}

function renderInvoice(invoice){
    const node = document.getElementById("invoice-template").content.cloneNode(true)
    const data = node.querySelectorAll("[data-field]")

    data.forEach( e => {
        const dataType = e.getAttribute("data-field")
        e.textContent = invoice[dataType] 
    })

    node.querySelector('[data-field="status"]').dataset.status = invoice.status;
    
    return node
}

async function loadClients() {
    
    const result = await fetch("api/clients");
    const clients = await result.json()

    container.replaceChildren()

    const clientList = []

    //Build the elements from the server data
    clients.forEach(client => {
        const clientElement = document.createElement('a')
        clientElement.id = client.id
        clientElement.classList.add("name-container") 
        clientElement.innerHTML = client.name
        clientElement.addEventListener('click', () => {loadInvoices(client.id)})
        clientList.push(clientElement)
    } )

    clientList.forEach(element => {container.append(element)})
    console.log(clientList)

}

loadClients()


