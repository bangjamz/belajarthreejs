# Belajar Three.js: Showcase dan Bahan Belajar Web 3D

Kumpulan project showcase dan bahan belajar **Three.js**, WebGL, dan *scroll animation* oleh **Dr. Indra Surya Permana**. Terbuka untuk mahasiswa, peserta workshop/seminar, maupun siapa saja yang ingin belajar membuat web 3D interaktif.

- **Halaman Showcase (GitHub Pages):** https://bangjamz.github.io/belajarthreejs/
- **Repository GitHub:** https://github.com/bangjamz/belajarthreejs

## Daftar Showcase

| No | Nama Project | Ringkasan | Demo |
| --- | --- | --- | --- |
| 1 | **JAMZ Hardware Exploded View** (`contoh web 1`) | Showcase 3D laptop dan smartphone dengan *exploded view*, *orbit controls* 360 derajat, dan callout komponen | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%201/jamz-3d-standalone.html) |
| 2 | **TF-90X Turbofan 3D** (`contoh web 2`) | Model 3D mesin jet turbofan interaktif dengan animasi bilah turbin dan inspeksi komponen | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%202/) |
| 3 | **Motion Reel Promosi Kampus** (`contoh web 3`) | Animasi *motion graphics* berbasis web dengan audio dalam rasio 16:9 dan 9:16 | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%203/) |
| 4 | **Simulasi Roket 3D** (`contoh web 4 roket belajar`) | Contoh dasar Three.js dalam 1 file HTML untuk mengenal *scene*, *geometry*, *camera*, dan *lighting* | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%204%20roket%20belajar/) |
| 5 | **Jus Segar Bu Darmi** (`contoh web 5 jus scroll`) | Latihan awal *scroll animation* sederhana berbasis posisi scroll | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%205%20jus%20scroll/) |
| 6 | **Warung Jus BangJamz** (`contoh web 6`) | Website produk berbasis *scroll animation* di Three.js memakai urutan frame dari Google Flow, ganti warna background dengan shader, dan halaman menu | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%206/) |

## Catatan Belajar dan Studi Kasus (Warung Jus BangJamz)

Untuk melihat proses iterasi nyata dari awal sampai selesai, termasuk contoh prompt dan video yang **gagal** beserta cara memperbaikinya:

1. [Catatan Percobaan: Gagal dan Berhasil (dilengkapi link per file di Google Drive)](./contoh%20web%206/docs/studi-kasus-iterasi-dan-troubleshooting.md)
2. [Shot dan Continuity Plan](./contoh%20web%206/docs/shot-continuity-plan.md)
3. [Paket Prompt v1 (Percobaan Awal)](./contoh%20web%206/docs/prompt-google-flow-bangjamz.md)
4. [Paket Prompt v2 (Versi Berhasil)](./contoh%20web%206/docs/prompt-google-flow-bangjamz-v2.md)

## Cara Menjalankan di Komputer Lokal

Karena project menggunakan ES Modules (`import`) dan tekstur WebGL, jalankan melalui server HTTP lokal (bukan klik dua kali file `.html`):

```bash
git clone https://github.com/bangjamz/belajarthreejs.git
cd belajarthreejs
python3 -m http.server 8000
```

Buka browser lalu akses `http://localhost:8000/`.
