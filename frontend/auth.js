async function registerUser(name, email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const err = new Error(result?.message || "Registrasi gagal");
    err.status = response.status;
    err.body = result;
    throw err;
  }

  return result;
}

async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const err = new Error(result?.message || "Login gagal");
    err.status = response.status;
    err.body = result;
    throw err;
  }

  if (result?.token) {
    localStorage.setItem("token", result.token);
  }
  if (result?.user?.role) {
    localStorage.setItem("userRole", result.user.role);
  }
  if (result?.user) {
    localStorage.setItem("user", JSON.stringify(result.user));
  }

  return result;
}

async function logoutUser() {
  try {
    if (localStorage.getItem("token")) {
      await apiFetch("/auth/logout", { method: "POST" });
    }
  } catch (err) {
    // Tetap lanjut bersihkan storage lokal walau token sudah invalid/expired
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("user");
    window.location.href = "login.html";
  }
}

function getAuthToken() {
  return localStorage.getItem("token");
}

function getUserRole() {
  return localStorage.getItem("userRole");
}

function isCreator() {
  const role = getUserRole();
  return role === "creator" || role === "admin";
}

function requireCreatorAccess() {
  const token = getAuthToken();
  if (!token) {
    window.location.href = "login.html";
    return false;
  }
  if (!isCreator()) {
    alert("Halaman Creator Studio hanya untuk role creator.");
    window.location.href = "index.html";
    return false;
  }
  return true;
}
