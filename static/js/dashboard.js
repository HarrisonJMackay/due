async function loadClients() {
    const result = await fetch("api/clients");

    const clients = await result.json()

    const clientContainer = document.getElementById('client-container')

    clients.forEach(client => )
}
