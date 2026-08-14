# System Architecture Breakdown: Personal Media Album

## 1. Struktur Database (Supabase PostgreSQL)
Sistem ini membutuhkan relasi yang kuat antara pengguna (Auth), album, dan item media.

### Tabel `users`
- Dikelola secara otomatis oleh **Supabase Auth**.

### Tabel `albums`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key ke tabel `auth.users`)
- `name` (String, nama album)
- `description` (Text, opsional)
- `created_at` (Timestamp)

### Tabel `media`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key ke tabel `auth.users`)
- `album_id` (UUID, Foreign Key ke tabel `albums`)
- `title` (String)
- `media_type` (Enum: `image` | `video`)
- `file_url` (String, URL dari Supabase Storage)
- `created_at` (Timestamp)

## 2. Supabase Storage & Keamanan (Row Level Security / RLS)
Karena aplikasi ini bersifat *private* per user:

- **Bucket Storage:** Buat satu bucket bernama `user_media`. Pastikan opsi "Public" **tidak dicentang**, agar file tidak bisa diakses sembarangan dari luar aplikasi.
- **RLS Policies:** 
  - Anda WAJIB mengaktifkan RLS pada tabel `albums`, `media`, dan bucket `user_media`. 
  - Atur *policy* agar user hanya bisa melakukan `SELECT`, `INSERT`, `UPDATE`, dan `DELETE` pada baris/file yang memiliki `user_id` sesuai dengan ID mereka saat login (menggunakan fungsi `auth.uid()`).

## 3. Peta Rute Aplikasi (React Router)
Struktur navigasi frontend untuk aplikasi:

- `/login` & `/register` : Halaman autentikasi.
- `/dashboard` : Halaman utama setelah login. Menampilkan semua media, dilengkapi dengan Dropdown/Sidebar filter berdasarkan kategori/album.
- `/albums` : Menampilkan daftar album dalam bentuk *grid/card*.
- `/albums/:id` : Halaman spesifik yang menampilkan media di dalam satu album tertentu.
- `/videos` : Halaman khusus yang memfilter dan hanya menampilkan media dengan tipe `video`.

## Catatan
- Supabase dijalankan secara lokal via docker.