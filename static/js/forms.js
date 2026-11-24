const LOGIN_PAGE = "login.html";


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
