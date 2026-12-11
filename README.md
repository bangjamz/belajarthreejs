# Belajar Three.js: Showcase Interaktif dan Bahan Ajar Mahasiswa

Kumpulan proyek pembelajaran dan showcase interaktif berbasis **Three.js**, WebGL shader, dan animasi *scroll-driven* oleh **Dr. Indra Surya Permana, S.Sos., M.M., M.Kom.** (Prodi S1 Informatika, Universitas Insan Mahardika Cirebon).

- **Live Showcase (GitHub Pages):** https://bangjamz.github.io/belajarthreejs/
- **Repository GitHub:** https://github.com/bangjamz/belajarthreejs
- **Arsip Aset Mentah dan Studi Kasus Gagal (Google Drive):** [Buka Folder Google Drive](https://drive.google.com/drive/folders/1DXkNJ2a97w_uSypjZOxbDMjUhyco2IoN)

## Daftar Modul dan Proyek Showcase

| Modul | Nama Proyek | Fokus Materi Pembelajaran | Tautan Demo Full-Page |
| --- | --- | --- | --- |
| 01 | **JAMZ 3D Exploded Showcase** (`contoh web 1`) | Model 3D *exploded view*, kamera interaktif 360 derajat, proyeksi hotspot 3D-ke-2D, dan kaca pembesar komponen | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%201/jamz-3d-standalone.html) |
| 02 | **TF-90X Turbofan Explainer** (`contoh web 2`) | Simulasi komponen mesin turbofan 3D interaktif, kontrol rotasi/inspeksi, dan antarmuka edukasi teknik | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%202/) |
| 03 | **Motion Reel Kampus UIM** (`contoh web 3`) | Motion engine berbasis kanvas/web, sinkronisasi audio, dan multi-rasio (16:9 YouTube dan 9:16 Reels) | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%203/) |
| 04 | **Roket 3D: Cara Kerja Roket** (`contoh web 4 roket belajar`) | Dasar-dasar *scene*, geometri primitif Three.js, pencahayaan, dan animasi edukatif ringan dalam 1 file HTML | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%204%20roket%20belajar/) |
| 05 | **Jus Segar Bu Darmi (Scroll v2)** (`contoh web 5 jus scroll`) | Pengenalan *scroll-driven animation* sederhana berbasis progress scroll | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%205%20jus%20scroll/) |
| 06 | **Warung Jus BangJamz (Nano Flow 3D)** (`contoh web 6`) | Integrasi video fisika cairan Google Flow (600 frame WebP), YIQ Hue Rotation Shader, GPU Sharpening, *Scroll Velocity Clamping*, manajemen VRAM, dan UI WCAG AA | [Buka Demo](https://bangjamz.github.io/belajarthreejs/contoh%20web%206/) |

## Bahan Belajar Khusus Modul 06 (Case-Based Learning)

Mahasiswa sangat disarankan membaca dokumentasi lengkap proses iterasi pada Modul 06, termasuk contoh prompt dan video yang **gagal** beserta cara memperbaikinya:

1. [Studi Kasus Iterasi dan Troubleshooting (Lengkap dengan Link File Gagal dan Berhasil di Google Drive)](./contoh%20web%206/docs/studi-kasus-iterasi-dan-troubleshooting.md)
2. [Shot dan Continuity Plan](./contoh%20web%206/docs/shot-continuity-plan.md)
3. [Paket Prompt v1 (Tahap Eksperimen Awal)](./contoh%20web%206/docs/prompt-google-flow-bangjamz.md)
4. [Paket Prompt v2 (Versi Berhasil dengan Keyframe Seragam)](./contoh%20web%206/docs/prompt-google-flow-bangjamz-v2.md)

## Cara Menjalankan di Komputer Lokal

Karena proyek menggunakan ES Modules (`import`) dan memuat tekstur WebGL, jalankan melalui server HTTP lokal (jangan membuka file `.html` langsung lewat protokol `file://`):

```bash
git clone https://github.com/bangjamz/belajarthreejs.git
cd belajarthreejs
python3 -m http.server 8000
```

Lalu buka browser dan akses `http://localhost:8000/`.
