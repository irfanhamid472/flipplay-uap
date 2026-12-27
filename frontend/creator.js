if (!requireCreatorAccess()) {
  throw new Error("Akses Creator Studio ditolak.");
}

const form = document.querySelector("#media-form");
const formTitle = document.querySelector("#form-title");
const mediaIdInput = document.querySelector("#media-id");
const submitBtn = document.querySelector("#submit-btn");
const cancelEditBtn = document.querySelector("#cancel-edit-btn");
const formStatus = document.querySelector("#form-status");
const listStatus = document.querySelector("#list-status");
const listEl = document.querySelector("#creator-media-list");
const creatorInfo = document.querySelector("#creator-info");

creatorInfo.textContent = `Login sebagai role: ${getUserRole()}`;

function clearFieldErrors() {
  form.querySelectorAll('[id^="error-"]').forEach((el) => {
    el.textContent = "";
  });
  formStatus.textContent = "";
}

function showFieldErrors(errors = {}) {
  Object.entries(errors).forEach(([field, messages]) => {
    const el = document.querySelector(`#error-${field}`);
    if (el) el.textContent = messages[0];
  });
}

function escapeText(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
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

function resetFormMode() {
  form.reset();
  mediaIdInput.value = "";
  formTitle.textContent = "Tambah Media Baru";
  submitBtn.textContent = "Simpan";
  cancelEditBtn.style.display = "none";
  clearFieldErrors();
}

function enterEditMode(item) {
  mediaIdInput.value = item.id;
  form.title.value = item.title || "";
  form.genre.value = item.genre || "";
  form.thumbnail.value = "";
  formTitle.textContent = `Edit Media #${item.id}`;
  submitBtn.textContent = "Update";
  cancelEditBtn.style.display = "inline-block";
  clearFieldErrors();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function loadCreatorMedia() {
  listStatus.textContent = "Memuat data...";
  listEl.innerHTML = "";

  try {
    const result = await apiFetch("/media");
    const items = Array.isArray(result?.data) ? result.data : [];
    listStatus.textContent = items.length ? "" : "Belum ada media.";

    items.forEach((item) => {
      const card = document.createElement("article");
      card.style.cssText =
        "border: 1px solid #ccc; padding: 10px; margin-bottom: 10px;";

      const imgUrl = getMediaImageUrl(item);
      card.innerHTML = `
        ${imgUrl ? `<img src="${escapeText(imgUrl)}" alt="${escapeText(item.title)}" width="150" /><br />` : "<p><em>Tidak ada thumbnail</em></p>"}
        <h3>${escapeText(item.title)}</h3>
        <p>Genre: ${escapeText(item.genre || "-")}</p>
      `;

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => enterEditMode(item));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.textContent = "Hapus";
      deleteBtn.style.marginLeft = "8px";
      deleteBtn.addEventListener("click", () => handleDelete(item.id));

      card.appendChild(editBtn);
      card.appendChild(deleteBtn);
      listEl.appendChild(card);
    });
  } catch (err) {
    listStatus.textContent = `Gagal memuat daftar media: ${err.message}`;
  }
}

async function handleDelete(id) {
  const confirmed = confirm("Yakin ingin menghapus media ini?");
  if (!confirmed) return;

  try {
    await apiFetch(`/media/${id}`, { method: "DELETE" });
    formStatus.textContent = "Media berhasil dihapus.";
    loadCreatorMedia();
  } catch (err) {
    if (err.status === 403) {
      alert("Kamu tidak punya akses untuk menghapus media.");
    } else {
      alert(`Gagal menghapus: ${err.message}`);
    }
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFieldErrors();

  const editId = mediaIdInput.value;
  const isEditing = Boolean(editId);

  submitBtn.disabled = true;
  submitBtn.textContent = isEditing ? "Mengupdate..." : "Menyimpan...";
  formStatus.textContent = "Mengirim data...";

  try {
    const formData = new FormData(form);
    if (!form.thumbnail.files.length) {
      formData.delete("thumbnail");
    }

    if (isEditing) {
      formData.append("_method", "PATCH");
      await apiFetch(`/media/${editId}`, { method: "POST", body: formData });
      formStatus.textContent = "Media berhasil diperbarui.";
    } else {
      await apiFetch("/media", { method: "POST", body: formData });
      formStatus.textContent = "Media baru berhasil ditambahkan.";
    }

    resetFormMode();
    loadCreatorMedia();
  } catch (err) {
    if (err.status === 422 && err.body?.errors) {
      showFieldErrors(err.body.errors);
      formStatus.textContent = "Periksa kembali input form.";
    } else if (err.status === 403) {
      formStatus.textContent =
        "Akses ditolak: hanya role creator yang bisa mengelola media.";
    } else {
      formStatus.textContent = `Gagal menyimpan: ${err.message}`;
    }
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = mediaIdInput.value ? "Update" : "Simpan";
  }
});

cancelEditBtn.addEventListener("click", resetFormMode);
document.querySelector("#logout-btn").addEventListener("click", logoutUser);

loadCreatorMedia();
