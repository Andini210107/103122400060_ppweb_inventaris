# Panduan Praktikum Modul 12 dan 13

Panduan ini dibuat berdasarkan bahan praktikum dan implementasi referensi yang diberikan. Jalankan setiap perintah dari folder yang disebutkan. Simpan screenshot hasil eksekusi sendiri ke folder `bukti/modul-12/` dan `bukti/modul-13/`.

## Modul 12 — Testing + Optimisasi Performa

Folder kerja: `inventaris-be`

### 1. Pengujian awal dan unit test
```powershell
npm test
npm test -- service
```
Periksa hasil test pada terminal. Modul ini menguji service dengan mock Prisma, AuthService, dan controller.

### 2. TypeScript, lint, E2E, dan coverage
```powershell
npx tsc --noEmit
npm run lint
npm run test:e2e
npm run test:cov
```
Catat hasil aktual. Jangan menyalin angka dari laporan referensi jika hasil lokal berbeda.

### 3. Pagination dan filter stok
Jalankan backend, login melalui `inventaris-be/test.http`, lalu uji:
- `GET /products?skip=0&take=10`
- `GET /products?lowStock=true`
- `GET /products?take=101` (harus ditolak validasi)

### 4. Index database
```powershell
npx prisma migrate dev --name add_product_indexes
```
Jika migrasi index sudah tercatat dan diterapkan pada database, jangan membuat migrasi duplikat. Cek index tabel `products` di pgAdmin:
```sql
SELECT indexname
FROM pg_indexes
WHERE tablename = 'products';
```

### 5. EXPLAIN ANALYZE dan query logging
Gunakan query pada materi Modul 12/asprak dan simpan hasil `EXPLAIN ANALYZE` sebelum serta sesudah index. Jangan mengklaim angka performa yang tidak diukur pada database sendiri.
Untuk query logging, atur `PRISMA_LOG_QUERY=true` sesuai shell yang digunakan, restart backend, lalu panggil endpoint. Periksa query yang tercetak di terminal.

### 6. Pemeriksaan akhir
```powershell
npm test
npm run test:e2e
npx tsc --noEmit
npm run test:cov
```

## Modul 13 — Integrasi AI Gemini

### 1. API key
Buat API key dari Google AI Studio. Isi hanya di file `inventaris-be/.env`:
```env
GEMINI_API_KEY="API_KEY_MILIKMU"
GEMINI_MODEL="MODEL_GEMINI_YANG_TERSEDIA"
```
Jangan mengirim API key melalui chat, screenshot, GitHub, atau laporan.

### 2. Jalankan dan uji backend
Pastikan backend aktif di port 3001. Login untuk memperoleh JWT, lalu gunakan request pada `inventaris-be/test.http`:
- `POST /ai/product-draft` dengan prompt produk yang valid.
- Prompt kosong untuk menguji validasi.
- Tanpa token untuk memastikan endpoint terlindungi.

### 3. Uji frontend
Buka `http://localhost:5173`, login, lalu coba fitur **Isi form dengan AI**. Masukkan deskripsi produk, jalankan proses, periksa semua kolom hasil AI, dan simpan hanya setelah memeriksa datanya.

### 4. Pengujian akhir
```powershell
# Backend
npm test
npm run test:e2e
npx tsc --noEmit

# Frontend (terminal pada folder inventaris-fe)
npm run build
npm run lint
```

## Daftar bukti yang perlu disiapkan sendiri

### Modul 12
1. Unit test baseline / test service.
2. Semua unit test lulus.
3. TypeScript dan lint.
4. E2E test.
5. Coverage.
6. Pagination berhasil.
7. Filter stok menipis berhasil.
8. Validasi `take=101`.
9. Migrasi index dan daftar index pgAdmin.
10. EXPLAIN ANALYZE sebelum dan sesudah index.
11. Query logging Prisma.
12. Pengecekan query kategori untuk N+1.
13. Pengujian akhir.

### Modul 13
1. API key di Google AI Studio (sensor key).
2. Unit test backend.
3. Endpoint AI berhasil dengan token.
4. Validasi prompt kosong.
5. Endpoint tanpa token.
6. Build dan lint frontend.
7. AI sedang memproses di browser.
8. Form terisi hasil AI.
9. Produk berhasil disimpan.
10. Penanganan API key/model bermasalah.
11. Test akhir backend dan frontend.

**Penting:** angka test, waktu respons, output SQL, dan isi form harus sesuai hasil aktual di komputermu. Bagian yang belum dijalankan jangan ditulis seolah-olah sudah berhasil.
