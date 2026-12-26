# Inventaris Toko — Praktikum Modul 12 & 13

**Disusun oleh:** Andini Pratiwi  
**NIM:** 103122400060  
**Mata kuliah:** Perancangan dan Pemrograman Web

Project ini merupakan salinan kerja dari bahan praktikum Inventaris Toko yang sudah dilengkapi implementasi Modul 12 (testing dan optimisasi performa) serta Modul 13 (integrasi Gemini API). Folder laporan dan screenshot milik mahasiswa lain sengaja tidak disertakan; bukti pengujian harus diambil dari komputer dan hasil eksekusi sendiri.

## Struktur

- `inventaris-be/` — NestJS, Prisma, PostgreSQL (port 3001)
- `inventaris-fe/` — React + Vite (port 5173)
- `PANDUAN-PRAKTIKUM-12-13.md` — langkah menjalankan dan daftar bukti yang perlu diambil

## Persiapan awal

1. Ekstrak ZIP.
2. Buka folder `inventaris-web-andini` di VS Code.
3. Pastikan Node.js, npm, PostgreSQL, pgAdmin, dan ekstensi REST Client tersedia.
4. Buat database PostgreSQL bernama `inventaris`.
5. Buka terminal PowerShell:

```powershell
cd inventaris-be
npm install
copy .env.example .env
```

6. Isi `DATABASE_URL` di `inventaris-be/.env` sesuai password PostgreSQL lokal.
7. Terapkan migrasi:

```powershell
npx prisma migrate dev
```

8. Jalankan backend:

```powershell
npm run start:dev
```

9. Buka terminal baru:

```powershell
cd inventaris-fe
npm install
npm run dev
```

10. Buka `http://localhost:5173`.

## Catatan penting

- Jangan membagikan file `.env` atau API key Gemini.
- Modul AI memerlukan `GEMINI_API_KEY` dari Google AI Studio di `.env` backend.
- Periksa `GEMINI_MODEL` di `.env.example`; jika model default tidak tersedia pada akun/API saat pengujian, ganti dengan model Gemini yang tersedia di Google AI Studio.
- Jangan memakai screenshot atau hasil pengujian mahasiswa lain sebagai bukti pribadi.
