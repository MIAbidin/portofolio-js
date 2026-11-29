# Portofolio Muhammad Irfan Abidin (miabidin.dev)

Website portofolio pribadi dengan panel admin untuk mengelola konten.

## Stack

- Next.js (App Router) dan React
- MongoDB dengan Mongoose
- NextAuth (credentials) untuk login admin
- Framer Motion untuk animasi
- Vercel Blob untuk penyimpanan gambar
- pdfkit (CV PDF) dan pptxgenjs (portofolio PPTX)

## Menjalankan secara lokal

1. Install dependency:

   ```bash
   npm install
   ```

2. Buat file `.env.local` dengan variabel berikut:

   | Variabel | Wajib | Keterangan |
   |---|---|---|
   | `MONGODB_URI` | Ya | URI MongoDB |
   | `NEXTAUTH_SECRET` | Ya | Secret untuk NextAuth |
   | `NEXTAUTH_URL` | Ya | Contoh `http://localhost:3000` |
   | `BLOB_READ_WRITE_TOKEN` | Ya | Token Vercel Blob untuk upload |
   | `EMAIL_SERVER` | Tidak | Konfigurasi SMTP untuk notifikasi pesan |
   | `EMAIL_FROM` | Tidak | Pengirim notifikasi |
   | `EMAIL_TO` | Tidak | Penerima notifikasi |

3. Jalankan server:

   ```bash
   npm run dev
   ```

## Seed dan admin

- `scripts/seed.ts` menghapus seluruh data dan mengisi data contoh. **Jangan jalankan di production.** Butuh `SEED_ADMIN_PASSWORD` (minimal 12 karakter).
- `scripts/set-admin-password.ts` mengganti password admin. Butuh `ADMIN_NEW_PASSWORD`.
- `scripts/seed-tahap3.ts` menambahkan setting dan sertifikat yang belum ada.

## Dokumentasi

- API: lihat [`docs/API.md`](docs/API.md)

## Deploy

Deploy otomatis lewat Vercel. Setiap push ke branch menghasilkan Preview, dan merge ke `main` menghasilkan Production.