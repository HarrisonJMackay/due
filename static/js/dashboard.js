const clientContainer = document.getElementById('container')

async function loadInvoices(clientId) {
    const result = await fetch("/auth/login", {
        method: "GET",
        body: {"client_id": clientId}
        });
    const invoices = await result.json()

    console.log(invoices)
}

async function loadClients() {
    const result = await fetch("api/clients");
    const clients = await result.json()

    const clientList = []

    //Build the elements from the server data
    clients.forEach(client => {
        const clientElement = document.createElement('p')
        clientElement.id = client.id
        clientElement.classList.add("name-container") 
        clientElement.innerHTML = client.name
        clientElement.addEventListener('click', () => {loadInvoices(client.id)})
        clientList.push(clientElement)
    } )

    clientList.forEach(element => {clientContainer.append(element)})
    console.log(clientList)

}

loadClients()


