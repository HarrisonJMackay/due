const LOGIN_PAGE = "/login";

// fetch() that sends JSON and sends the user to the login page if their session has ended.
async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json" },
  });
  if (res.status === 401) {
    window.location.href = LOGIN_PAGE;
  }
  return res;
}

function showStatus(el, message, type) {
  el.textContent = message;
  el.className = `status status--${type}`;
  el.hidden = !message;
}

// Pulls a readable error out of a failed Flask response.
async function errorMessage(res, fallback) {
  const body = await res.json().catch(() => ({}));
  return body.error || body.msg || body.message || fallback;
}
