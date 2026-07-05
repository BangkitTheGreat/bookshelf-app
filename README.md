# Bookshelf App

Aplikasi rak buku berbasis **vanilla JavaScript** — submission untuk kelas Dicoding *Belajar Membuat Front-End Web untuk Pemula*.

## Fitur

- Tambah buku: judul, penulis, tahun, status selesai/belum dibaca
- Dua rak terpisah: **Belum selesai dibaca** dan **Selesai dibaca**, buku bisa dipindah antar rak
- Hapus buku dari rak
- Cari buku berdasarkan judul
- Data tersimpan di `localStorage` — bertahan setelah browser ditutup

## Struktur

- `index.html` — markup dua rak + form (dilengkapi `data-testid` untuk auto-review Dicoding)
- `main.js` — seluruh logika: state array buku, render per rak, event handling, sinkronisasi localStorage
- `style.css` — styling

## Menjalankan

Buka `index.html` langsung di browser. Tanpa dependency, tanpa build.
