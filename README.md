# FitCheck

Aplikasi lemari digital dan pelacak Cost-Per-Wear (CPW). Pengguna mencatat koleksi pakaian, mencatat pakaian yang dikenakan setiap hari (OOTD), dan melihat seberapa sepadan harga tiap item terhadap frekuensi pemakaiannya.

## Teknologi

| Lapisan  | Teknologi                                                |
| -------- | -------------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS                 |
| Backend  | Node.js, Express 5, TypeScript, Zod (validasi)           |
| Database | PostgreSQL (kompatibel dengan Supabase), driver `pg`     |

## Struktur Proyek

```
fitcheck/
├── client/                    Frontend (React)
│   └── src/
│       ├── components/        Layar dan komponen UI
│       ├── hooks/             useWardrobeStore (state + panggilan API)
│       ├── lib/api.ts         Klien HTTP ke backend
│       ├── types/             Tipe data bersama
│       └── utils/             Format Rupiah, tanggal, dan CPW
├── server/                    Backend (Express)
│   ├── migrations/            Skema database (file SQL berurutan)
│   ├── seeds/                 Data contoh
│   └── src/
│       ├── config/            Environment dan path
│       ├── db/                Pool koneksi, migrasi, seed
│       ├── middleware/        Penanganan error
│       ├── modules/           Dikelompokkan per fitur
│       │   ├── items/         schema, repository, service, controller, routes
│       │   ├── ootd/
│       │   ├── stats/
│       │   └── health/
│       ├── app.ts             Konfigurasi Express
│       └── index.ts           Titik masuk server
├── design/                    Referensi desain HTML asli
└── docker-compose.yml         PostgreSQL lokal (opsional)
```

Setiap modul backend mengikuti alur yang sama: `routes` meneruskan request ke `controller`, yang memvalidasi input dengan `schema` (Zod), memanggil `service` (aturan bisnis), yang berkomunikasi dengan database melalui `repository` (SQL).

## Prasyarat

- Node.js 20 atau lebih baru
- PostgreSQL 14 atau lebih baru, atau akun Supabase

## Menjalankan Secara Lokal

1. Instal dependensi dari root proyek:

   ```bash
   npm install
   ```

2. Siapkan database. Pilih salah satu:

   - PostgreSQL lokal dengan Docker: `docker compose up -d`
   - PostgreSQL yang sudah terpasang: buat database dan user, lalu sesuaikan `DATABASE_URL`
   - Supabase: lihat bagian "Menggunakan Supabase"

3. Salin file environment:

   ```bash
   cp server/.env.example server/.env
   ```

4. Jalankan migrasi dan isi data contoh (opsional):

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. Jalankan frontend dan backend bersamaan:

   ```bash
   npm run dev
   ```

   Frontend: http://localhost:3000. Backend: http://localhost:4000. Selama development, Vite meneruskan permintaan `/api` ke backend sehingga tidak diperlukan pengaturan CORS tambahan.

## Menggunakan Supabase

1. Buat project di Supabase, lalu buka Project Settings > Database > Connection string > URI.
2. Isi `server/.env`:

   ```
   DATABASE_URL=postgresql://postgres.xxxx:PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
   DATABASE_SSL=true
   ```

3. Jalankan `npm run db:migrate`. Tabel akan terbentuk dan dapat dilihat di Table Editor Supabase.

Backend hanya membutuhkan koneksi PostgreSQL, sehingga layanan PostgreSQL lain (Neon, Railway, dan sejenisnya) bekerja dengan cara yang sama.

## Variabel Environment

File `server/.env`:

| Variabel       | Keterangan                                                | Default                 |
| -------------- | --------------------------------------------------------- | ----------------------- |
| `NODE_ENV`     | `development` atau `production`                           | `development`           |
| `PORT`         | Port server                                               | `4000`                  |
| `DATABASE_URL` | Connection string PostgreSQL (wajib)                      | -                       |
| `DATABASE_SSL` | `true` untuk database hosting seperti Supabase            | `false`                 |
| `CORS_ORIGIN`  | Origin frontend yang diizinkan, dipisahkan koma           | `http://localhost:3000` |

File `client/.env` (opsional): `VITE_API_URL` bila API berada di domain berbeda dari frontend.

## Perintah

| Perintah              | Fungsi                                                    |
| --------------------- | --------------------------------------------------------- |
| `npm run dev`         | Menjalankan frontend dan backend dengan hot reload        |
| `npm run build`       | Build frontend dan backend                                |
| `npm start`           | Menjalankan server production                             |
| `npm run db:migrate`  | Menerapkan migrasi yang belum dijalankan                  |
| `npm run db:seed`     | Mengisi data contoh bila tabel masih kosong               |
| `npm run lint`        | Pemeriksaan tipe TypeScript untuk client dan server       |

Untuk mengganti seluruh isi tabel dengan data contoh: `npm run db:seed -w server -- --reset`.

## Deployment

```bash
npm run build
NODE_ENV=production npm start
```

Pada mode production, server Express menyajikan hasil build frontend (`client/dist`) dan API dari satu alamat, sehingga cukup satu layanan yang di-deploy. Pastikan `DATABASE_URL` dan `DATABASE_SSL` diatur pada environment hosting, dan jalankan `npm run db:migrate` pada setiap rilis yang mengubah skema.

## Dokumentasi API

Prefix: `/api`. Seluruh respons berformat JSON. Keberhasilan dibungkus dalam `{ "data": ... }`; kegagalan dalam `{ "error": { "code", "message", "details?" } }`.

| Method | Endpoint          | Keterangan                                              |
| ------ | ----------------- | ------------------------------------------------------- |
| GET    | `/health`         | Status server dan koneksi database                      |
| GET    | `/items`          | Daftar item. Filter: `category`, `status`, `search`     |
| GET    | `/items/:id`      | Detail satu item                                        |
| POST   | `/items`          | Menambah item                                           |
| PATCH  | `/items/:id`      | Mengubah sebagian field item (misalnya `status`)        |
| DELETE | `/items/:id`      | Menghapus item                                          |
| GET    | `/ootd-logs`      | Riwayat log OOTD, terbaru lebih dulu                    |
| POST   | `/ootd-logs`      | Menyimpan log OOTD                                      |
| DELETE | `/ootd-logs/:id`  | Menghapus log OOTD                                      |
| GET    | `/stats`          | Ringkasan: total item, total nilai, rata-rata CPW, dsb. |

Contoh menambah item:

```http
POST /api/items
Content-Type: application/json

{
  "name": "Kaos Polos Heavyweight",
  "brand": "Uniqlo",
  "category": "Top",
  "price": 149000,
  "status": "BERSIH",
  "imageUrl": "",
  "colorHex": "#8C96A4",
  "colorName": "Abu-abu",
  "size": "M",
  "purchaseDate": "2026-11-18",
  "sleeveType": "pendek"
}
```

Nilai yang diterima:

- `category`: `Top`, `Bottom`, `Footwear`, `Outer`
- `status`: `BERSIH`, `KOTOR`, `DIPAKAI`
- `sleeveType` (hanya untuk `Top`): `pendek`, `panjang`, `tiga-perempat`, `tanpa-lengan`
- `imageUrl`: URL `http(s)` atau data URL gambar; boleh kosong

Contoh menyimpan log OOTD:

```http
POST /api/ootd-logs
Content-Type: application/json

{ "date": "2026-12-20", "itemIds": ["<id-item-1>", "<id-item-2>"] }
```

Penyimpanan log berjalan dalam satu transaksi: log dicatat, `wearCount` setiap item bertambah satu, dan statusnya menjadi `DIPAKAI`. Bila ada item yang tidak ditemukan, seluruh perubahan dibatalkan. Menghapus log mengembalikan `wearCount` item terkait.

Kode status: `200` berhasil, `201` dibuat, `204` dihapus, `400` data tidak valid, `404` tidak ditemukan, `413` data terlalu besar, `429` terlalu banyak request, `500` kesalahan server.

## Skema Database

- `wardrobe_items`: koleksi pakaian beserta harga, jumlah pemakaian, status, dan foto.
- `ootd_logs`: satu baris per hari pencatatan, menyimpan total nilai pakaian.
- `ootd_log_items`: item pada setiap log. Nama dan harga disimpan sebagai salinan sehingga riwayat tetap utuh walaupun item kemudian dihapus dari lemari.

Aturan data (kategori, status, harga tidak negatif, format warna) dijaga di dua tempat: validasi Zod pada API dan `CHECK` constraint pada database.

## Catatan Desain

- CPW dihitung sebagai harga dibagi jumlah pemakaian. Rata-rata CPW hanya mencakup item yang sudah pernah dipakai.
- Foto yang diunggah dikompres di browser (maksimal 720 px) lalu disimpan sebagai data URL pada kolom `image_url`. Pendekatan ini sederhana, tetapi membuat daftar item berukuran besar bila koleksi banyak. Untuk skala yang lebih besar, pindahkan foto ke Supabase Storage dan simpan URL-nya saja; kolom `image_url` sudah menerima URL biasa sehingga tidak perlu perubahan skema.
- Aplikasi saat ini berjalan untuk satu pengguna tanpa login. Untuk mendukung banyak pengguna, tambahkan tabel `users`, kolom `user_id` pada `wardrobe_items` dan `ootd_logs`, serta autentikasi (misalnya Supabase Auth atau JWT).
