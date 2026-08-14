# 🗺️ Peta Jalan Development: Personal Media Album

> **Stack:** React 19 + Vite · Supabase (Auth, DB, Storage) · React Router v6 · Tailwind CSS · Vercel

---

## FASE 0 — Setup & Konfigurasi Awal
> **Tujuan:** Menyiapkan semua fondasi sebelum menulis satu baris pun kode bisnis.

### Langkah 0.1 — Install Dependencies
```bash
npm install @supabase/supabase-js react-router-dom
npm install -D tailwindcss @tailwindcss/vite
```
**Output:** `package.json` terupdate, semua library tersedia.

---

### Langkah 0.2 — Buat Project Supabase (Dashboard)
1. Buka [supabase.com](https://supabase.com) → New Project.
2. Catat nilai berikut dari **Settings → API**:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public key` → `VITE_SUPABASE_ANON_KEY`

---

### Langkah 0.3 — Konfigurasi Environment Variables
Buat file `.env` di root project:
```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
> [!CAUTION]
> Pastikan `.env` sudah masuk ke `.gitignore`. **JANGAN PERNAH** commit file ini.

---

### Langkah 0.4 — Scaffold Struktur Folder `src/`
```
src/
├── assets/
├── components/          ← UI components reusable
│   ├── MediaCard.jsx
│   ├── AlbumCard.jsx
│   ├── Navbar.jsx
│   └── UploadModal.jsx
├── hooks/               ← Custom hooks (logika Supabase)
│   ├── useAuth.js
│   ├── useMedia.js
│   └── useAlbums.js
├── lib/
│   └── supabase.js      ← Inisialisasi Supabase client
├── pages/               ← Halaman utama
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   ├── DashboardPage.jsx
│   ├── AlbumsPage.jsx
│   ├── AlbumDetailPage.jsx
│   └── VideosPage.jsx
├── App.jsx              ← Router setup
├── main.jsx
└── index.css            ← Tailwind directives
```

---

### Langkah 0.5 — Konfigurasi Tailwind CSS
Update `vite.config.js` dan `index.css` untuk mengaktifkan Tailwind.

---

## FASE 1 — Database & Backend (Supabase)
> **Tujuan:** Menyiapkan semua infrastruktur backend sebelum menyentuh frontend.

### Langkah 1.1 — Buat Tabel `albums` (SQL Editor)
```sql
CREATE TABLE albums (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name        TEXT NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

---

### Langkah 1.2 — Buat Tabel `media` (SQL Editor)
```sql
CREATE TYPE media_type_enum AS ENUM ('image', 'video');

CREATE TABLE media (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  album_id    UUID REFERENCES albums(id) ON DELETE SET NULL,
  title       TEXT,
  media_type  media_type_enum NOT NULL,
  file_url    TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

---

### Langkah 1.3 — Aktifkan RLS & Buat Policies
**Untuk tabel `albums`:**
```sql
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;

-- User hanya bisa lihat/kelola album miliknya sendiri
CREATE POLICY "albums: user owns row" ON albums
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

**Untuk tabel `media`:**
```sql
ALTER TABLE media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "media: user owns row" ON media
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

---

### Langkah 1.4 — Buat Storage Bucket `user_media`
1. Supabase Dashboard → **Storage → New Bucket**.
2. Nama: `user_media` · **Pastikan TIDAK centang "Public"**.
3. Tambah RLS policy untuk storage:
```sql
-- User hanya bisa akses folder miliknya (folder = user_id)
CREATE POLICY "storage: user owns folder" ON storage.objects
  USING (bucket_id = 'user_media' AND auth.uid()::text = (storage.foldername(name))[1])
  WITH CHECK (bucket_id = 'user_media' AND auth.uid()::text = (storage.foldername(name))[1]);
```

---

## FASE 2 — Inisialisasi Client & Routing
> **Tujuan:** Menghubungkan React dengan Supabase dan menyiapkan struktur navigasi.

### Langkah 2.1 — Buat `src/lib/supabase.js`
```js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

---

### Langkah 2.2 — Setup React Router di `App.jsx`
Definisikan semua route:
| Route | Component | Guard |
|---|---|---|
| `/login` | `LoginPage` | Public only |
| `/register` | `RegisterPage` | Public only |
| `/dashboard` | `DashboardPage` | 🔒 Protected |
| `/albums` | `AlbumsPage` | 🔒 Protected |
| `/albums/:id` | `AlbumDetailPage` | 🔒 Protected |
| `/videos` | `VideosPage` | 🔒 Protected |

---

### Langkah 2.3 — Buat `ProtectedRoute` Component
Komponen wrapper yang redirect ke `/login` jika user belum terautentikasi. Menggunakan `useAuth` hook.

---

## FASE 3 — Autentikasi
> **Tujuan:** Sistem login/register yang fungsional dan aman.

### Langkah 3.1 — Buat `useAuth` Hook (`src/hooks/useAuth.js`)
Fungsi yang di-expose:
- `user` — state user yang sedang login
- `loading` — status loading saat cek session
- `signUp(email, password)`
- `signIn(email, password)`
- `signOut()`

Gunakan `supabase.auth.onAuthStateChange()` untuk reactive state.

---

### Langkah 3.2 — Buat `LoginPage.jsx`
- Form: Email + Password + tombol Login
- Link ke `/register`
- Handling error (wrong password, user not found)
- Redirect ke `/dashboard` setelah sukses

---

### Langkah 3.3 — Buat `RegisterPage.jsx`
- Form: Email + Password + Confirm Password
- Validasi password match di sisi client
- Redirect ke `/login` atau langsung `/dashboard` setelah sukses

---

### Langkah 3.4 — Buat `Navbar.jsx`
- Tampilkan nama/email user
- Tombol **Sign Out** yang memanggil `signOut()`
- Navigasi ke Dashboard, Albums, Videos

---

## FASE 4 — Fitur Inti: Media & Album
> **Tujuan:** Mengimplementasikan semua CRUD untuk media dan album.

### Langkah 4.1 — Buat `useAlbums` Hook
Fungsi yang di-expose:
- `albums` — list album user
- `fetchAlbums()` — query `SELECT * FROM albums WHERE user_id = auth.uid()`
- `createAlbum(name, description)` — `INSERT`
- `deleteAlbum(albumId)` — `DELETE` (cascade ke media)

---

### Langkah 4.2 — Buat `useMedia` Hook
Fungsi yang di-expose:
- `mediaItems` — list media user
- `fetchMedia(albumId?)` — query semua atau filter by album
- `uploadMedia(file, albumId, title)` — upload ke Storage, lalu `INSERT` ke tabel `media`
- `deleteMedia(mediaId, fileUrl)` — hapus dari Storage + hapus row dari DB
- `fetchVideos()` — query khusus `WHERE media_type = 'video'`

> [!IMPORTANT]
> Path upload ke Storage harus menggunakan format `{user_id}/{timestamp}_{filename}` agar RLS storage berfungsi.

---

### Langkah 4.3 — Buat `UploadModal.jsx`
- Input file (accept: `image/*, video/*`)
- Input title (opsional)
- Dropdown pilih album (opsional)
- Progress bar upload
- Memanggil `uploadMedia()` dari `useMedia`

---

### Langkah 4.4 — Buat `MediaCard.jsx`
- Jika `media_type === 'image'`: render `<img loading="lazy" />` + signed URL
- Jika `media_type === 'video'`: render `<video controls />` atau `react-player`
- Tombol Delete
- Tampilkan title & tanggal

---

### Langkah 4.5 — Buat `AlbumCard.jsx`
- Tampilkan nama album + jumlah item
- Klik → navigasi ke `/albums/:id`
- Tombol Delete

---

## FASE 5 — Halaman-Halaman Utama
> **Tujuan:** Merakit semua komponen menjadi halaman yang utuh.

### Langkah 5.1 — `DashboardPage.jsx`
- Gunakan `useMedia` untuk fetch semua media
- Gunakan `useAlbums` untuk populate dropdown/sidebar filter
- Tampilkan `MediaCard` dalam grid layout
- Tombol "Upload" yang membuka `UploadModal`
- Filter by album (ubah state `selectedAlbum`, re-fetch)

---

### Langkah 5.2 — `AlbumsPage.jsx`
- Gunakan `useAlbums` untuk fetch semua album
- Tampilkan `AlbumCard` dalam grid layout
- Form inline atau modal untuk "Create Album"

---

### Langkah 5.3 — `AlbumDetailPage.jsx`
- Baca `:id` dari URL params
- Gunakan `useMedia` dengan filter `album_id = :id`
- Tampilkan grid `MediaCard` milik album tersebut
- Tombol "Upload" yang pre-fill album

---

### Langkah 5.4 — `VideosPage.jsx`
- Gunakan `useMedia` → `fetchVideos()`
- Tampilkan hanya `MediaCard` bertipe video dalam grid

---

## FASE 6 — Polish & Optimasi
> **Tujuan:** Performa, UX, dan keamanan production-ready.

### Langkah 6.1 — Performa Media
- Pastikan semua `<img>` menggunakan `loading="lazy"`
- Pertimbangkan `react-window` atau `react-virtual` jika jumlah media > 100 item
- Generate signed URL dengan expiry (jangan simpan URL permanen di DB, atau gunakan private bucket + signed URL saat render)

---

### Langkah 6.2 — Error Handling & Loading States
- Setiap hook harus expose state `loading` dan `error`
- Tampilkan skeleton loader saat data belum siap
- Tampilkan pesan error yang informatif

---

### Langkah 6.3 — Responsive Design
- Pastikan grid layout responsif (mobile → tablet → desktop)
- Test `UploadModal` di mobile

---

### Langkah 6.4 — Deploy ke Vercel
1. Push ke GitHub repository
2. Connect ke Vercel → Import project
3. Set Environment Variables di Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy 🚀

---

## Ringkasan Urutan Prioritas

```
FASE 0 (Setup)  →  FASE 1 (Database)  →  FASE 2 (Routing)
      ↓
FASE 3 (Auth)  →  FASE 4 (Hooks & Components)  →  FASE 5 (Pages)
      ↓
FASE 6 (Polish & Deploy)
```

> [!TIP]
> Kerjakan **satu fase selesai dulu** sebelum lanjut ke fase berikutnya. Jangan lompat langsung ke Pages sebelum Auth berfungsi.
