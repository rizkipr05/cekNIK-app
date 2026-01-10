# Cek NIK - Verifikasi Peserta via Excel

Aplikasi web sederhana untuk mengecek apakah sebuah NIK terdaftar di daftar peserta berbasis Excel. Pengguna cukup mengunggah file `.xlsx/.xls`, lalu memasukkan NIK untuk melihat status dan detail data jika ditemukan.

## Fitur
- Upload Excel dan bangun indeks NIK dari sheet pertama.
- Pencarian NIK instan tanpa koneksi server (semua di sisi browser).
- Tampilkan detail baris jika NIK ditemukan.
- Validasi dasar: file kosong, header tidak sesuai, dan input NIK kosong.

## Kebutuhan
- Node.js 18+ (disarankan)
- npm / pnpm / yarn

## Cara Menjalankan (Development)
```bash
npm install
npm run dev
```

## Build Production
```bash
npm run build
npm run preview
```

## Format Data Excel
Pastikan file Excel memiliki:
- Sheet pertama berisi data peserta.
- Kolom dengan header persis `NIK`.
- Format kolom `NIK` diset ke **Text** agar angka tidak berubah menjadi scientific notation.

Contoh header:
```
NIK, Nama, Kelas, Kota, ...
```

## Cara Pakai
1. Upload file Excel.
2. Masukkan NIK yang ingin dicek.
3. Klik **Cek** atau tekan **Enter**.
4. Aplikasi menampilkan status:
   - **Data ditemukan** dan detail kolom.
   - **Belum terdaftar** jika tidak ada di data.

## Teknologi
- React + Vite
- SheetJS (`xlsx`)

