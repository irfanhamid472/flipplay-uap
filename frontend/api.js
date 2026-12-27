function handleExpiredSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("userRole");
  alert("Sesi kamu telah berakhir, silakan login kembali.");
  window.location.href = "login.html";
}

async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("token");
  const isFormData = options.body instanceof FormData;

  const headers = {
    Accept: "application/json",
    ...(options.headers || {}),
  };

  if (!isFormData && options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    if (!endpoint.startsWith("/auth/login")) {
      handleExpiredSession();
    }
    const errBody = await response.json().catch(() => null);
    const err = new Error(errBody?.message || "Unauthenticated");
    err.status = 401;
    err.body = errBody;
    throw err;
  }

  if (!response.ok) {
    const errBody = await response.json().catch(() => null);
    const err = new Error(errBody?.message || "Terjadi kesalahan pada server");
    err.status = response.status;
    err.body = errBody;
    throw err;
  }

  if (response.status === 204) return null;
  return response.json();
}
