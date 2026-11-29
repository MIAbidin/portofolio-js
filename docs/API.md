# API Portofolio

Semua response memakai format:

```json
{ "success": true, "data": {} }
```

atau saat gagal:

```json
{ "success": false, "error": "pesan" }
```

## Endpoint publik

| Method | Path | Keterangan |
|---|---|---|
| GET | `/api/projects` | Daftar project. Query: `featured=true`, `categoryId`, `slug`, `limit` |
| GET | `/api/projects/:id` | Detail project |
| GET | `/api/categories` | Daftar kategori beserta `projectsCount` |
| GET | `/api/skills` | Daftar skill. Query: `category`, `subcategory`, `featured`, `groupBy=subcategory` |
| GET | `/api/experiences` | Daftar pengalaman. Query: `type=work|education`, `limit` |
| GET | `/api/settings` | Semua setting, atau `?key=nama_key` |
| GET | `/api/certifications` | Sertifikat aktif |
| POST | `/api/messages` | Kirim pesan kontak. Field: `senderName`, `senderEmail`, `subject`, `message`, `website` (honeypot, harus kosong). Rate limit 5 per 10 menit per IP |
| GET | `/api/cv/download?lang=en|id` | Unduh CV PDF |
| GET | `/api/portfolio/download/pptx?lang=en|id` | Unduh portofolio PPTX |

## Endpoint admin (perlu login)

Semua endpoint di bawah membalas `401` jika belum login.

| Method | Path | Keterangan |
|---|---|---|
| POST | `/api/projects` | Buat project |
| PUT | `/api/projects/:id` | Ubah project. Duplikat slug dibalas `409` |
| DELETE | `/api/projects/:id` | Hapus project |
| POST | `/api/categories` | Buat kategori |
| PUT / DELETE | `/api/categories/:id` | Ubah / hapus kategori (ditolak jika masih ada project) |
| POST | `/api/skills` | Buat skill. Nama duplikat dibalas `409` |
| PUT / DELETE | `/api/skills/:id` | Ubah / hapus skill |
| POST | `/api/experiences` | Buat pengalaman |
| PUT / DELETE | `/api/experiences/:id` | Ubah / hapus pengalaman |
| GET | `/api/certifications?all=true` | Semua sertifikat (termasuk nonaktif) |
| POST | `/api/certifications` | Buat sertifikat |
| PUT / DELETE | `/api/certifications/:id` | Ubah / hapus sertifikat |
| PUT | `/api/settings` | Upsert setting berdasarkan `key` |
| POST | `/api/settings` | Buat setting baru |
| PUT / DELETE | `/api/settings/:id` | Ubah / hapus setting |
| GET | `/api/messages` | Daftar pesan. Query: `isRead`, `limit`, `page` |
| GET / PATCH / DELETE | `/api/messages/:id` | Detail / tandai dibaca / hapus |
| PATCH / DELETE | `/api/messages/bulk` | Bulk tandai dibaca / hapus. Body: `{ ids: [] }` |
| GET | `/api/admin/stats` | Statistik dashboard |
| POST | `/api/upload?folder=projects|icons` | Upload gambar (PNG, JPG, WebP). SVG ditolak |

## Catatan

- Upload gambar disimpan di Vercel Blob.
- Rate limit disimpan di memori server, jadi berlaku per instance.
- Pesan kontak tetap tersimpan meskipun notifikasi email gagal.