# LAPORAN PRAKTIKUM

*Disusun untuk memenuhi Tugas Laporan Praktikum Mata Kuliah Perancangan dan Pemrograman Web*

<br><br>

<img src="docsscreenshot/TUP_Vertikal copy.png" alt="Deskripsi Gambar" width="300" height="300" />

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

# LAPORAN PRAKTIKUM 13
## Integrasi AI Gemini API pada Project Inventaris

## 1. Gambaran Praktikum

Praktikum Modul 13 bertujuan mengintegrasikan layanan AI Gemini ke aplikasi Inventaris Web. Fitur yang diterapkan adalah **Isi Form dengan AI**, yang membantu pengguna membuat draf data produk berdasarkan deskripsi teks.

## 2. Konfigurasi API Key

API key Gemini dibuat melalui Google AI Studio dan disimpan pada file `inventaris-be/.env`. API key hanya digunakan oleh backend dan tidak ditampilkan di frontend atau dimasukkan ke repositori.

Contoh konfigurasi:

```env
GEMINI_API_KEY="ISI_DENGAN_API_KEY_MILIK_SENDIRI"
```

![Screenshot 1 - Konfigurasi API key tanpa menampilkan nilai rahasia](screenshot/modul-13/01-konfigurasi.png)

## 3. Implementasi Backend

Backend menyediakan endpoint:

```http
POST http://localhost:3001/ai/product-draft
```

Endpoint menerima deskripsi produk dari frontend, meneruskannya ke Gemini, kemudian mengembalikan draf produk dalam format data yang dapat digunakan untuk mengisi formulir.

API key disimpan di `.env` backend. Nilai API key tidak dicantumkan dalam laporan.

## 4. Implementasi dan Pengujian Fitur AI di Browser

### 4.1 AI Menghasilkan Draf Produk

Pengguna memasukkan deskripsi produk pada bagian **Isi Form dengan AI**, kemudian menekan tombol untuk memproses deskripsi tersebut.

Contoh prompt:

> Indomie goreng rasa rendang, harga 3500, stok 120 bungkus.

![Screenshot 2 - Fitur AI menghasilkan draf](screenshot/modul-13/02-ai-generate.png)

### 4.2 Form Terisi Otomatis

Setelah proses AI berhasil, hasil draf digunakan untuk mengisi kolom data produk. Pengguna tetap perlu memeriksa hasil sebelum menyimpannya.

![Screenshot 3 - Form produk terisi otomatis](screenshot/modul-13/03-form-terisi.png)

### 4.3 Menyimpan Produk Hasil AI

Setelah memeriksa data yang dihasilkan, pengguna menyimpan produk melalui tombol **Tambah Produk**. Produk kemudian diperiksa pada daftar produk.

![Screenshot 4 - Produk hasil AI tersimpan](screenshot/modul-13/04-produk-tersimpan.png)

## 5. Hasil Pengujian

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | Backend berhasil dijalankan | Berhasil |
| 2 | Fitur AI menerima deskripsi produk | Berhasil |
| 3 | AI menghasilkan draf produk | Berhasil |
| 4 | Hasil AI mengisi formulir produk | [Konfirmasi sesuai pengujian] |
| 5 | Produk hasil AI tersimpan | [Konfirmasi sesuai pengujian] |

## 6. Kesimpulan

Fitur AI Gemini berhasil diintegrasikan ke aplikasi Inventaris Web. Pengguna dapat memberikan deskripsi produk dalam bentuk teks dan memperoleh draf data produk dari AI. Hasil AI perlu diperiksa kembali oleh pengguna sebelum disimpan ke database.

---

**Keamanan:** Jangan memasukkan API key asli ke screenshot, laporan, atau GitHub. Jika API key pernah terunggah atau terkirim ke pihak lain, cabut key tersebut dan buat key pengganti.
