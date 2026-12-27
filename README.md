# FlipPlay — Web & REST API (Modul 6)

Aplikasi katalog media **FlipPlay** dengan backend REST API Laravel (autentikasi JWT, RBAC `user` vs `creator`, upload thumbnail ke public storage) yang terintegrasi dengan frontend JavaScript murni.

## Teknologi

- **Backend:** Laravel, PHP 8.3+, MySQL, `php-open-source-saver/jwt-auth`
- **Frontend:** HTML, JavaScript (Vanilla / `fetch`), Live Server (`127.0.0.1:5500`)
- **Testing:** Postman

## Struktur Folder

- `laravel/` — REST API backend FlipPlay
- `frontend/` — Antarmuka web (`config.js`, `api.js`, `auth.js`, `index.html`, `app.js`, `login.html`, `register.html`, `creator.html`, `creator.js`)

## Cara Menjalankan Backend

1. Masuk ke folder backend:
   `cd laravel`
2. Install dependency:
   `composer install`
3. Salin environment:
   `cp .env.example .env`
4. Generate key & JWT secret:
   `php artisan key:generate`
   `php artisan jwt:secret`
5. Sesuaikan koneksi database di `.env`, lalu jalankan migrasi & seeder:
   `php artisan migrate --seed`
6. Buat symlink storage publik:
   `php artisan storage:link`
7. Bersihkan cache config dan jalankan server:
   `php artisan config:clear`
   `php artisan serve`
   Backend berjalan di `http://127.0.0.1:8000`.

## Cara Menjalankan Frontend

1. Buka folder `frontend/` di VS Code.
2. Pastikan `API_BASE_URL` di `frontend/config.js` mengarah ke `http://127.0.0.1:8000/api`.
3. Klik kanan `frontend/index.html` → **Open with Live Server** (berjalan di `http://127.0.0.1:5500`).

## Akun Demo

- **Role `creator`:** _(isi email & password dari Seeder milikmu)_
- **Role `user`:** Daftar lewat halaman `register.html` (otomatis mendapat role `user`)

## Dokumentasi Endpoint API

| Method                 | Endpoint             | Auth        | Role              | Deskripsi                                                       |
| ---------------------- | -------------------- | ----------- | ----------------- | --------------------------------------------------------------- |
| POST                   | `/api/auth/register` | Tidak       | Publik            | Mendaftarkan akun baru (role default `user`)                    |
| POST                   | `/api/auth/login`    | Tidak       | Publik            | Login dan mengembalikan token JWT                               |
| GET                    | `/api/auth/me`       | Ya (Bearer) | `user`, `creator` | Mengambil profil pengguna aktif                                 |
| POST                   | `/api/auth/logout`   | Ya (Bearer) | `user`, `creator` | Mengakhiri sesi dan mem-blacklist token JWT                     |
| GET                    | `/api/media`         | Tidak       | Publik            | Menampilkan daftar katalog media                                |
| GET                    | `/api/media/{id}`    | Tidak       | Publik            | Menampilkan detail satu media                                   |
| POST                   | `/api/media`         | Ya (Bearer) | `creator`         | Menambah media baru (mendukung upload thumbnail via `FormData`) |
| POST (`_method=PATCH`) | `/api/media/{id}`    | Ya (Bearer) | `creator`         | Memperbarui data media dan/atau mengganti thumbnail             |
| DELETE                 | `/api/media/{id}`    | Ya (Bearer) | `creator`         | Menghapus data media                                            |
