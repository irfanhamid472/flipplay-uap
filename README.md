# FlipPlay — Web & REST API (Modul 6)

Aplikasi katalog media **FlipPlay** dengan backend REST API Laravel (autentikasi JWT, RBAC `user` vs `creator`, upload thumbnail ke public storage) yang terintegrasi dengan frontend JavaScript murni.

## Teknologi

- **Backend:** Laravel, PHP 8.3+, MySQL, `php-open-source-saver/jwt-auth`
- **Frontend:** HTML, CSS (`styles.css`), JavaScript (Vanilla / `fetch`), Live Server (`127.0.0.1:5500`)
- **Testing:** Postman

## Struktur Folder

- `laravel/` — REST API backend FlipPlay
- `frontend/` — Antarmuka web (`config.js`, `api.js`, `auth.js`, `index.html`, `app.js`, `login.html`, `register.html`, `creator.html`, `creator.js`, `styles.css`)

## Cara Menjalankan Backend

1. Masuk ke folder backend:
   ```bash
   cd laravel
   ```
