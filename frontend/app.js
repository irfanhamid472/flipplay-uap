const mediaListEl = document.querySelector("#media-list");
const statusEl = document.querySelector("#status-message");
const paginationEl = document.querySelector("#pagination");

function renderNavByRole() {
  const token = getAuthToken();
  const role = getUserRole();

  const creatorMenu = document.querySelector("#creator-studio-menu");
  const loginLink = document.querySelector("#login-link");
  const registerLink = document.querySelector("#register-link");
  const logoutBtn = document.querySelector("#logout-btn");
  const authInfo = document.querySelector("#auth-info");

  if (token) {
    loginLink.style.display = "none";
    registerLink.style.display = "none";
    logoutBtn.style.display = "inline-block";
    authInfo.textContent = `Login sebagai role: ${role || "user"}`;
  } else {
    loginLink.style.display = "inline";
    registerLink.style.display = "inline";
    logoutBtn.style.display = "none";
    authInfo.textContent = "Mode tamu (belum login)";
  }

  if (token && (role === "creator" || role === "admin")) {
    creatorMenu.style.display = "inline";
  } else {
    creatorMenu.style.display = "none";
  }
}

function getMediaImageUrl(item) {
  const rawUrl = item.thumbnail_url || item.file_url || item.thumbnail || "";
  if (!rawUrl) return "";

  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
    return rawUrl.replace(
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/,
      STORAGE_ORIGIN,
    );
  }

  const cleanPath = rawUrl.replace(/^\/+/, "");
  return cleanPath.startsWith("storage/")
    ? `${STORAGE_ORIGIN}/${cleanPath}`
    : `${STORAGE_ORIGIN}/storage/${cleanPath}`;
}

function escapeText(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderPagination(meta) {
  paginationEl.innerHTML = "";
  if (!meta || meta.last_page <= 1) return;

  if (meta.current_page > 1) {
    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.textContent = "Sebelumnya";
    prevBtn.addEventListener("click", () => loadMedia(meta.current_page - 1));
    paginationEl.appendChild(prevBtn);
  }

  const info = document.createElement("span");
  info.textContent = ` Halaman ${meta.current_page} / ${meta.last_page} `;
  paginationEl.appendChild(info);

  if (meta.current_page < meta.last_page) {
    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.textContent = "Berikutnya";
    nextBtn.addEventListener("click", () => loadMedia(meta.current_page + 1));
    paginationEl.appendChild(nextBtn);
  }
}

async function loadMedia(page = 1) {
  statusEl.textContent = "Memuat data...";
  mediaListEl.innerHTML = "";

  try {
    const result = await apiFetch(`/media?page=${page}`);
    const items = Array.isArray(result?.data) ? result.data : [];
    statusEl.textContent = items.length ? "" : "Belum ada media.";

    mediaListEl.innerHTML = items
      .map((item) => {
        const imgUrl = getMediaImageUrl(item);
        const imgHtml = imgUrl
          ? `<img src="${escapeText(imgUrl)}" alt="${escapeText(item.title)}" width="180" />`
          : "<p><em>Tidak ada thumbnail</em></p>";

        return `
          <article style="border: 1px solid #ccc; padding: 10px; margin-bottom: 10px;">
            ${imgHtml}
            <h3>${escapeText(item.title)}</h3>
            <p>Genre: ${escapeText(item.genre || "-")}</p>
          </article>
        `;
      })
      .join("");

    renderPagination(result?.meta);
  } catch (err) {
    statusEl.textContent = `Gagal memuat katalog: ${err.message}`;
  }
}

document.querySelector("#logout-btn").addEventListener("click", logoutUser);

renderNavByRole();
loadMedia();
