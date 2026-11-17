async function loadClients() {
    const result = await fetch("api/clients");
    const clients = await result.json()
    const clientContainer = document.getElementById('client-container')

    const clientList = []

    //Build the elements from the server data
    clients.forEach(client => {
        const clientElement = document.createElement('p')
        clientElement.id = client.id
        clientElement.classList.add("name-container") 
        clientElement.innerHTML = client.name
        clientList.push(clientElement)
    } )

    clientList.forEach(element => {clientContainer.append(element)})
    console.log(clientList)

}

loadClients()
