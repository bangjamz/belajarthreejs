# Studi Kasus Iterasi dan Troubleshooting: Warung Jus BangJamz (Three.js + Google Flow)

Dokumen ini disusun sebagai bahan belajar berbasis kasus (*case-based learning*) untuk mahasiswa Informatika Universitas Insan Mahardika (UIM) Cirebon. Mahasiswa dapat mempelajari seluruh alur produksi nyata, termasuk **kesalahan yang sempat terjadi**, **hasil generate yang gagal**, analisis akar masalah, hingga **solusi teknis yang berhasil**.

Seluruh file arsip mentah dan contoh gagal berukuran besar disimpan di Google Drive agar repository GitHub tetap ringan untuk di-clone:
- **Folder Arsip Lengkap Proyek:** [Google Drive belajar threejs](https://drive.google.com/drive/folders/1DXkNJ2a97w_uSypjZOxbDMjUhyco2IoN)
- **Folder Arsip Warung Jus BangJamz (`contoh web 6`):** [Folder contoh web 6 di Drive](https://drive.google.com/drive/folders/1rWBfd2XRbIc816O5BRQn7pY3Nr0NAxc8)

## 1. Fase Awal: Parallax 2.5D Murni vs Kebutuhan Fisika Cairan

Pada iterasi pertama, website dibangun memakai teknik layer PNG/WebP 4K transparan yang digerakkan dengan Three.js (`PlaneGeometry` berlapis di sumbu Z).
- **Backup Aset PNG 4K Mentah (`work/`):** [Buka Folder work di Drive](https://drive.google.com/drive/folders/10xk4QWnE8qB43csAx78Y2-ib2WhTqpQ-)
- **Kendala yang Ditemukan:**
  1. Animasi belah buah, aliran susu masuk ke gelas, dan cipratan susu (*milk splash*) terasa kaku jika hanya memakai perpindahan posisi/opasitas sprite 2D.
  2. Gelas kaca tampak tetap kosong saat aliran susu turun karena tidak ada simulasi permukaan cairan yang naik secara alami.
- **Keputusan Teknis:** Beralih ke alur **Nano Flow 3D** (keyframe Start-End -> video fisika cairan Google Flow -> ekstraksi image sequence WebP -> rendering Three.js).

## 2. Kasus Gagal 1: Inkonsistensi Bentuk Wadah dan Warna Latar pada Keyframe v1

Pada percobaan pertama di Google Flow, setiap keyframe di-generate dengan warna latar berbeda-beda (biru, kuning, hijau, merah) tanpa mengunci geometri wadah.
- **Prompt v1 (Tahap Awal):** [prompt-google-flow-bangjamz.md](./prompt-google-flow-bangjamz.md)
- **Hasil Generate Gambar v1 (Tidak Konsisten):** [Folder gemini-flow-generated v1 di Drive](https://drive.google.com/drive/folders/1EkSrCP8f9Tmp_kKjBLS9ouW3rLf9YSAj)
- **Keyframe v1 Lama:** [Folder keyframes v1 di Drive](https://drive.google.com/drive/folders/1DaJJVVRH7SlPVduYD3iowucASY7P6JG6)
- **Akar Masalah:**
  1. Bentuk gelas berubah antar keyframe (Keyframe 3 gelas polos, Keyframe 5 gelas berulir).
  2. Perbedaan warna latar antar Start Frame dan End Frame membuat model video menganggapnya sebagai dua adegan berbeda.

## 3. Kasus Gagal 2: Video Google Flow Efek Slide PowerPoint dan Morphing Objek

Pengujian klip video dari keyframe v1 menunjukkan perbedaan perilaku antara model **Veo 3.1 Lite (8 detik)** dan **Omni 1.2 Flash (5 detik)** serta efek buruk dari warna latar yang tidak seragam.

| File Video Uji Coba | Tautan Google Drive | Gejala Kegagalan | Analisis Penyebab |
| --- | --- | --- | --- |
| `clips 1v1.mp4` | [Lihat clips 1v1.mp4](https://drive.google.com/file/d/1CQOi-8YGcz5ji5l6ZAiS6W_UKavBrK93/view) | Kedua buah saling mendekat lalu terbelah dengan jumlah potongan berlebih/tidak wajar | Jarak visual Start-End terlalu jauh dan prompt belum melarang perubahan jumlah objek |
| `clips 1v2.mp4` | [Lihat clips 1v2.mp4](https://drive.google.com/file/d/1wYCBgjV6WXRfK5awhFaoGFUIqdBFknUE/view) | Di 1 detik terakhir terjadi potongan seperti transisi slide, belahan stroberi menghilang lalu membelah ulang | Perbedaan skala buah terlalu ekstrem antara Start Frame dan End Frame |
| `clips 3.mp4` | [Lihat clips 3.mp4](https://drive.google.com/file/d/1_5sUHTmsxPkWN4Y6OmDQRyyo2eci2YG5/view) | Video tampak seperti 2 slide PowerPoint yang ditempel; warna latar berubah mendadak baru susu mengalir | Warna background Start Frame dan End Frame berbeda sehingga model melakukan *hard-cut* |
| `01-split V0.mp4` | [Lihat 01-split V0.mp4](https://drive.google.com/file/d/17-LqTgw3-4vY337e3n_qtk4AuxUNkJeY/view) | Versi awal sebelum penguncian transisi halus | Perlu penyelarasan ulang pasangan keyframe dan kamera |

- **Folder Seluruh Video Uji Coba Gagal (`assets/clips/`):** [Buka Folder clips di Drive](https://drive.google.com/drive/folders/17Cbs-xuv4gXKh4NyTHi2Dz4C6pYjbtSH)

## 4. Solusi yang Berhasil: Keyframe v2 Seragam (Pixel-Locked) + Omni 1.2 Flash

Untuk mengatasi seluruh kegagalan di atas, diterapkan 3 aturan kunci:
1. **Satu Warna Dasar Seragam:** Seluruh 6 keyframe (`KF1` sampai `KF6`) dikunci menggunakan 1 warna latar biru langit studio yang identik agar tidak ada *hard-cut* di Google Flow.
2. **Geometri Pixel-Locked:** Posisi gelas, ukuran gelas polos, dan garis meja batu pada `KF3`, `KF4`, `KF5`, dan `KF6` dikunci pada koordinat piksel yang persis sama.
3. **Model Omni 1.2 Flash (5 detik):** Dipilih karena lebih patuh menjaga jumlah dan bentuk objek dibanding Veo 3.1 Lite pada transisi Start-End presisi.

- **Prompt v2 (Berhasil):** [prompt-google-flow-bangjamz-v2.md](./prompt-google-flow-bangjamz-v2.md)
- **Folder Keyframe v2 (`1920x1080` Seragam):** [Folder keyframes-v2 di Drive](https://drive.google.com/drive/folders/1AqS4RC-aaP676iO5kOvZ5ilXgP6G_e-x)
  - [01-hero-start.png](https://drive.google.com/file/d/1djhelmhzOuSVdtmNvU0gPM3jRHoEFQXF/view)
  - [02-split-end.png](https://drive.google.com/file/d/1w1hU9G4pMFum3yfh4gGs_6OAPvKbA4-T/view)
  - [03-glass-empty-end.png](https://drive.google.com/file/d/1txWZJ92vpu6OFlfpFqMYf8Yz5Acu5sDK/view)
  - [04-milk-pour-end.png](https://drive.google.com/file/d/1-2tCnhf38yY4sxc4kBargOFzjiIJz6VJ/view)
  - [05-splash-end.png](https://drive.google.com/file/d/1rOpdUfyyih0DFV0qCyT-WMBxXRPDMC77/view)
  - [06-finale-end.png](https://drive.google.com/file/d/1WIA0aiAatNBXxh9p48vlSJVHkyPM45O7/view)
- **Folder 5 Video Mentah Berhasil (`assets/raw-videos/`):** [Folder raw-videos di Drive](https://drive.google.com/drive/folders/1Xwli7PTEw7CAnvhnOqGi3OIGl3WV3qCz)
  - [01-split.mp4](https://drive.google.com/file/d/1V6fgpolxKjzNXGDS39dNWlYbPbeYlWwS/view)
  - [02-to-glass.mp4](https://drive.google.com/file/d/1Ddh50IA0u6145eKqD4sGBCJy_IRpagdn/view)
  - [03-pour-milk.mp4](https://drive.google.com/file/d/1-80zgtcaEW8Rr0rSm_epoI2f4EUvkyi9/view)
  - [04-fruit-splash.mp4](https://drive.google.com/file/d/17IbcXpGNwDt6O00uyItH8E_0CiDmBu7_/view)
  - [05-to-finale.mp4](https://drive.google.com/file/d/16u1MbWcFj9fbj77hZxWrvxH0BgtI_Pn3/view)

## 5. Kasus Gagal 3 dan Optimasi Shader di Three.js

Setelah 5 video mulus didapatkan, muncul 3 tantangan teknis saat integrasi web di [app.js](../app.js):

1. **Artefak Kotak-Kotak (Blocky) saat Mengubah Warna Latar:**
   - *Gagal:* Memakai *hard chroma-key* (`mix(col, targetColor, mask)`) pada video H.264 4:2:0 memunculkan tepi kotak-kotak di pinggir gelas dan bayangan cahaya.
   - *Solusi:* Menggunakan **YIQ Hue Rotation Shader** (`rotateHueYIQ`) yang menjaga kanal luminansi `Y` 100% utuh dan hanya memutar krominansi (`I, Q`) pada area biru. Hasilnya warna latar berubah mulus per beat (Biru Langit -> Teal -> Hijau Melon -> Azure -> Ungu Berry -> Berry-Coral) tanpa artefak sama sekali, sementara warna buah dan susu tetap natural.
2. **Ketajaman Video 720p pada Monitor Retina:**
   - *Solusi:* Mengekstrak ulang seluruh 600 frame lewat PNG lossless ke WebP kualitas `94`, menerapkan **5-tap GPU Contrast-Adaptive Sharpening** di fragment shader, serta mengganti frame pertama (`Hero`) dan frame terakhir (`Finale/Close-Up`) memakai file PNG asli `1920x1080`.
3. **Scroll Terasa Terburu-buru Saat Trackpad Disapu Cepat:**
   - *Solusi:* Menerapkan **Scroll Velocity Clamping** berbasis `dt` (`MAX_SCROLL_VEL = 0.24` progress/detik) dan memperpanjang `.scroll-track` ke `920vh`, ditambah transisi **Finale Hero Close-Up** sebelum halaman menu 7 kartu muncul.
