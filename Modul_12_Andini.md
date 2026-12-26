# LAPORAN PRAKTIKUM

*Disusun untuk memenuhi Tugas Laporan Praktikum Mata Kuliah Perancangan dan Pemrograman Web*

<br><br>

<img src="docs/screenshot/TUP_Vertikal copy.png" alt="Deskripsi Gambar" width="300" height="300" />

<br><br>

**Disusun oleh :**

| Nama | NIM |
|---|---|
| Andini Pratiwi | 103122400060 |

<br><br>

### PROGRAM STUDI S1 SOFTWARE ENGINEERING
### TELKOM UNIVERSITY PURWOKERTO
### 2026 / 2027

</div>

<br>

---

# LAPORAN PRAKTIKUM 12
## Testing dan Optimisasi Performa Project Inventaris

## 1. Gambaran Praktikum

Praktikum Modul 12 berfokus pada pengujian aplikasi Inventaris Web dan optimisasi performa backend. Pengujian dilakukan pada backend NestJS, Prisma, dan PostgreSQL.

## 2. Persiapan dan Menjalankan Aplikasi

Backend dijalankan dari folder `inventaris-be` menggunakan perintah:

```bash
npm run start:dev
```

Frontend dijalankan dari folder `inventaris-fe` menggunakan perintah:

```bash
npm run dev
```

Database menggunakan PostgreSQL pada port `5432`. Aplikasi frontend diakses melalui `http://localhost:5173`, sedangkan backend berjalan pada port `3001`.

**Hasil:** Aplikasi berhasil dijalankan. Backend berhasil melakukan kompilasi TypeScript tanpa error dan modul utama NestJS berhasil dimuat.

![Screenshot 1 - Backend berhasil berjalan](screenshot/modul-12/01-backend.png)

## 3. Pengujian Fitur Aplikasi

Pengujian dilakukan pada fitur utama inventaris, yaitu autentikasi, pengelolaan kategori, dan pengelolaan produk.

### 3.1 Login

Pengguna melakukan login menggunakan akun yang telah didaftarkan.

![Screenshot 2 - Login berhasil](screenshot/modul-12/02-login.png)

### 3.2 Pengelolaan Kategori dan Produk

Pengujian meliputi penambahan kategori serta penambahan, perubahan, dan penghapusan data produk.

![Screenshot 3 - Pengelolaan kategori dan produk](screenshot/modul-12/03-kategori-produk.png)

### 3.3 Persistensi Data

Halaman aplikasi dimuat ulang untuk memastikan data yang telah disimpan tetap tersedia dari database.

![Screenshot 4 - Data tetap tersimpan setelah refresh](screenshot/modul-12/04-persistensi.png)

## 4. Pengujian Otomatis dan Optimisasi

Bagian ini diisi berdasarkan hasil perintah yang benar-benar dijalankan. Jangan menuliskan jumlah test atau hasil optimisasi sebelum memperoleh hasil aktual.

| Pengujian | Perintah | Hasil aktual |
|---|---|---|
| Unit test | `npm test` | [Isi sesuai hasil terminal] |
| End-to-end test | `npm run test:e2e` | [Isi sesuai hasil terminal] |
| Test coverage | `npm run test:cov` | [Isi sesuai hasil terminal] |
| Pemeriksaan TypeScript | `npx tsc --noEmit` | [Isi sesuai hasil terminal] |

## 5. Kesimpulan

Aplikasi Inventaris Web berhasil dijalankan menggunakan frontend React, backend NestJS, dan database PostgreSQL. Pengujian manual dilakukan pada autentikasi, pengelolaan kategori dan produk, serta persistensi data. Hasil pengujian otomatis dan optimisasi dicatat sesuai keluaran perintah yang dijalankan.

---

**Catatan:** Empat screenshot inti sudah cukup untuk dokumentasi ringkas. Tambahkan screenshot terminal pengujian otomatis hanya jika perintah tersebut benar-benar dijalankan.
