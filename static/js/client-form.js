// Change this if your Flask route is different.
const CLIENTS_URL = "/api/clients";

const form = document.getElementById("client-form");
const statusEl = document.getElementById("status");
const submitBtn = document.getElementById("submit-btn");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showStatus(statusEl, "", "error");

  // The server assigns id and user_id (user_id comes from the session), so the form only sends these.
  const data = Object.fromEntries(new FormData(form));
  const client = {
    name: data.name.trim(),
    contact: data.contact.trim(),
    email: data.email.trim(),
    phone: data.phone.trim(),
    address: data.address.trim(),
  };

  if (!client.name) {
    showStatus(statusEl, "Enter the client's name.", "error");
    return;
  }

  submitBtn.disabled = true;
  try {
    const res = await apiFetch(CLIENTS_URL, {
      method: "POST",
      body: JSON.stringify(client),
    });

    if (!res.ok) {
      showStatus(statusEl, await errorMessage(res, "Could not save the client."), "error");
      return;
    }

    showStatus(statusEl, `${client.name} saved.`, "success");
    form.reset();
    document.getElementById("name").focus();
  } catch {
    showStatus(statusEl, "Could not reach the server. Check your connection and try again.", "error");
  } finally {
    submitBtn.disabled = false;
  }
});
