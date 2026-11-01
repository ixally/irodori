# Irodori Kanji — UI modular

Situs belajar bahasa Jepang dengan antarmuka Irodori Kanji yang sudah ada. Versi ini melengkapi viewer materi dengan semua bab Nyuumon, Shokyuu 1, dan Shokyuu 2.

## Cakupan materi

- **Nyuumon · A1:** Bab 1–18.
- **Shokyuu 1 · A2:** Bab 1–18.
- **Shokyuu 2 · A2:** Bab 1–18.
- Total **54 bab**. Bab 7–18 Nyuumon dan seluruh Shokyuu 1–2 menambahkan **1.612 slide** dari 48 presentasi pengajar resmi; Bab 3–6 Nyuumon lama juga mendapat penjelasan per slide yang lebih spesifik.
- Setiap slide memiliki judul, bagian, dan **penjelasan Bahasa Indonesia** yang menerangkan isi serta tujuan belajar.
- Pertanyaan atau tugas yang meminta jawaban menyediakan kolom ketik. Jawaban berkunci dinilai otomatis dan dikunci setelah dikirim; variasi aksara Jepang dan romaji diterima bila sesuai. Jawaban pribadi, lisan, diskusi, atau yang kuncinya tidak tunggal tersimpan dan dapat dikunci **tanpa skor**.
- Slide sumber dirender menjadi WebP. Sebanyak **969 MP3 baru** diekstrak tanpa mengubah byte dan dipetakan kembali ke slide asal; pemeriksaan hash ke presentasi sumber lulus.

Tab **MATERI | KOTOBA | KANJI | LATIHAN | CATATAN**, penggantian level, data kosakata/kanji, latihan lama, dan pemutar musik tetap dipertahankan. Jawaban serta progres tersimpan di `localStorage` pada browser ini.

## Jalankan lokal

Tidak ada dependency frontend yang perlu dipasang.

```sh
python3 -m http.server 4173
```

Buka `http://localhost:4173`. JavaScript dibutuhkan untuk fitur interaktif.

## Build dan Direct Upload

Node.js diperlukan untuk build runtime mandiri:

```sh
npm run build
```

Hasil build ada di `dist/` dan hanya memuat file yang dipakai situs. Folder khusus dapat dipilih:

```sh
node scripts/build.mjs /path/ke/folder-runtime-khusus
```

Build mengosongkan folder output yang dipilih. Gunakan folder runtime khusus, bukan folder berisi file lain. ZIP **Direct Upload** yang disediakan memiliki `index.html` di root bersama `assets/`; ZIP **Modular Source** berisi proyek, dokumentasi, dan skrip build.

Aset materi lengkap berukuran ratusan megabita karena audio sumber dipertahankan; jangan menghapus folder audio jika situs harus memutar Choukai. ZIP besar tidak dapat diunggah sebagai satu file biasa ke GitHub: dokumentasi resminya menyebut batas unggah browser 25 MiB per file dan blokir di atas 100 MiB untuk file repo biasa. Untuk memasukkan situs ke repo, ekstrak paket lalu push isi proyek dengan GitHub Desktop atau Git CLI; Git LFS/Release adalah pilihan untuk file biner besar. Lihat [About large files on GitHub](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github).

## Struktur utama

```text
index.html
assets/
  css/                      Gaya situs, viewer, dan tata letak mobile
  images/                   Logo dan favicon
  js/                       Data, katalog, latihan, UI, dan pemutar
  materials/
    nyuumon/bab1–bab18/      Slide WebP dan MP3
    s1/bab1–bab18/           Slide WebP dan MP3
    s2/bab1–bab18/           Slide WebP dan MP3
scripts/
  build.mjs                  Build Direct Upload khusus
SOURCES.md                   Sumber resmi dan catatan hak materi
```

Script classic dengan atribut `defer` dimuat berurutan di `index.html`; urutan tersebut penting untuk data materi lintas berkas. Jangan ubah menjadi `type="module"` tanpa menambahkan impor/ekspor yang sesuai.

## Sumber dan hak materi

Slide dan audio pengajar diambil dari tautan resmi Japan Foundation Jakarta yang tercantum di [SOURCES.md](SOURCES.md). Materi asli, ilustrasi, dan audio tetap milik pemegang haknya. Proyek ini adalah alat bantu belajar independen dan tidak berafiliasi dengan atau didukung oleh The Japan Foundation; pengguna yang menerbitkan ulang paket perlu mengikuti ketentuan penggunaan sumber.
