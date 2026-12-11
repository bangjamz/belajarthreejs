# Panduan Prompt Video Google Flow v2 (Anti Slide-Cut dan Gelas Terkunci): Warung Jus BangJamz

Dokumen v2 ini dirancang khusus untuk menyambung 6 keyframe baru berlatar **1 warna biru langit studio seragam** dan **posisi gelas terkunci 100% di piksel yang sama** di folder `assets/keyframes-v2/`.

## Kenapa v2 Ini Jauh Lebih Mulus di Google Flow?
1. **Satu Warna Latar Seragam (`KF1` sampai `KF6`):** Menghilangkan penyebab utama efek "transisi slide PPT / hard cut" yang muncul ketika warna latar berubah drastis antar Start dan End Frame.
2. **Posisi Gelas Terkunci Presisi (`KF3` sampai `KF6`):** Gelas kaca silinder polos berdiri tepat di piksel kanan-tengah yang identik pada keempat keyframe, sehingga Google Flow fokus 100% pada fisika aliran susu, jatuhnya potongan buah, dan cipratan tanpa menggeser gelas.
3. **Susu Putih dan Buah Sama-Sama Kontras:** Latar biru langit segar membuat aliran susu putih, isi susu di dalam gelas, cipratan susu, stroberi merah, jeruk oranye, dan daun mint semuanya terbaca tajam.
4. **Warna-Warni Tiap Beat Tetap Bisa di Three.js:** Setelah 5 klip video jadi, gradasi warna latar berubah-ubah per beat tetap bisa kita terapkan mulus lewat shader Three.js tanpa merusak animasi cairan.

## Pengaturan Rekomendasi Google Flow
- **Mode:** `Frames to Video` (Start Frame -> End Frame)
- **Rasio Aspek:** `16:9`
- **Model dan Jumlah Output:**
  - Untuk Klip 1 (Belah Buah): **Omni 1.2 Flash (5 detik)** atau **Veo 3.1 - Lite (8 detik)**, set **1 output** per percobaan.
  - Untuk Klip 2 sampai 5 (Kamera Turun, Tuang Susu, Buah Jatuh dan Cipratan, Finale): **`Veo 3.1 - Lite` (default 8 detik, 10 kredit)**, set **1 output** per percobaan agar paling hemat dan fisika cairan paling stabil.
- **Folder Keyframe Sumber:** `/Users/bangjamz/Documents/antigravity/belajar threejs/contoh web 6/assets/keyframes-v2/`
- **Folder Simpan Video Hasil:** `/Users/bangjamz/Documents/antigravity/belajar threejs/contoh web 6/assets/raw-videos/`

## Peta Pasangan Keyframe Berantai (5 Klip)

| Klip   | File Output (`assets/raw-videos/`) | Start Frame (`assets/keyframes-v2/`) | End Frame (`assets/keyframes-v2/`) | Fokus Gerakan Fisik                                                              |
| :----- | :--------------------------------- | :----------------------------------- | :--------------------------------- | :------------------------------------------------------------------------------- |
| Klip 1 | `01-split.mp4`                     | `01-hero-start.png`                  | `02-split-end.png`                 | Stroberi kiri dan jeruk kanan terbelah di tempatnya masing-masing tanpa tabrakan |
| Klip 2 | `02-to-glass.mp4`                  | `02-split-end.png`                   | `03-glass-empty-end.png`           | Kamera tilt turun ke meja batu sambil belahan buah naik keluar lewat atas        |
| Klip 3 | `03-pour-milk.mp4`                 | `03-glass-empty-end.png`             | `04-milk-pour-end.png`             | Kotak susu masuk kanan atas, miring, menuang aliran susu mengisi gelas 70%       |
| Klip 4 | `04-fruit-splash.mp4`              | `04-milk-pour-end.png`               | `05-splash-end.png`                | Kotak susu keluar, potongan buah jatuh masuk susu, memicu mahkota cipratan       |
| Klip 5 | `05-to-finale.mp4`                 | `05-splash-end.png`                  | `06-finale-end.png`                | Cipratan mereda, susu berpusar merah-oranye jadi jus dingin akhir bergarnish     |

## Daftar Prompt Video Google Flow v2 (Siap Copy-Paste)

### Klip 1 (`01-split.mp4`): Stroberi dan Jeruk Terbelah di Tempatnya
- **Start Frame:** `assets/keyframes-v2/01-hero-start.png`
- **End Frame:** `assets/keyframes-v2/02-split-end.png`
```text
Continuous single-take commercial food macro video, 120fps slow motion, locked camera with identical sunlit sky-blue studio background throughout. The strawberry stays strictly on the left and the orange stays strictly on the right; they NEVER move toward each other and NEVER collide. Each fruit smoothly slices open down the center right in its own spot with zero visible knife, opening gently to reveal glistening red strawberry flesh and juicy translucent orange segments with tiny sparkling droplets spraying outward: strictly 2 strawberry halves on the left and strictly 2 orange halves on the right (4 halves total, no extra pieces, no disappearing pieces). No wipe cut, no slide transition, no hands, no text.
```

### Klip 2 (`02-to-glass.mp4`): Kamera Turun Menuju Gelas Kaca Polos Kosong
- **Start Frame:** `assets/keyframes-v2/02-split-end.png`
- **End Frame:** `assets/keyframes-v2/03-glass-empty-end.png`
```text
Continuous single-take smooth vertical camera tilt downward against the exact same sunlit sky-blue studio wall. Do NOT morph the fruit into the glass. First, the four sliced fruit halves float smoothly upward and exit completely above the top edge of the frame; seamlessly as the camera pans downward, the pale honed limestone tabletop and the tall smooth plain empty clear crystal glass enter cleanly from below and settle upright in the right-center. Keep the left half of the frame completely uncluttered, identical lighting throughout, no hard cut, no slide transition, no morphing, no hands, no text.
```

### Klip 3 (`03-pour-milk.mp4`): Kotak Susu Masuk dan Menuang Mengisi Gelas
- **Start Frame:** `assets/keyframes-v2/03-glass-empty-end.png`
- **End Frame:** `assets/keyframes-v2/04-milk-pour-end.png`
```text
Continuous single-take commercial fluid video, 120fps slow motion, strictly locked stationary camera on the exact same sunlit sky-blue studio wall and pale stone tabletop. The tall smooth plain clear glass stays 100% locked in the exact same position without moving or shifting. A clean white and pastel-blue milk carton (zero text) glides in smoothly from the upper-right, tilts gracefully over the rim of the glass, and pours a silky, glossy continuous stream of cold pure-white milk straight down into the center of the glass. The milk realistically splashes softly at the bottom and rises steadily inside the glass until 70% full with gentle creamy surface ripples. No hard cut, no slide transition, no glass movement, no extra hands, no text.
```

### Klip 4 (`04-fruit-splash.mp4`): Kotak Keluar, Buah Jatuh Masuk Susu, dan Cipratan Proporsional
- **Start Frame:** `assets/keyframes-v2/04-milk-pour-end.png`
- **End Frame:** `assets/keyframes-v2/05-splash-end.png`
```text
Continuous single-take 120fps high-speed commercial fluid video, strictly locked stationary camera on the exact same sunlit sky-blue studio wall and pale stone tabletop. The tall smooth plain glass stays 100% locked in the exact same pixel position without shifting or sliding. First, the milk carton stops pouring cleanly, tilts upright, and exits smoothly off the upper-right edge. Immediately after, small fresh strawberry slices, peeled orange segments, and a crisp green mint leaf drop naturally from above under gravity and plunge straight into the cold white milk inside the glass, triggering a crisp, realistic white milk crown splash erupting neatly upward from the exact glass rim with flying glossy droplets proportional to the glass width. No hard cut, no slide transition, no glass shifting, no extra hands, no text.
```

### Klip 5 (`05-to-finale.mp4`): Cipratan Mereda Menjadi Sajian Akhir Jus
- **Start Frame:** `assets/keyframes-v2/05-splash-end.png`
- **End Frame:** `assets/keyframes-v2/06-finale-end.png`
```text
Continuous single-take 120fps commercial studio video, strictly locked stationary camera on the exact same sunlit sky-blue studio wall and pale stone tabletop. The tall smooth plain glass stays 100% locked in the exact same position without shifting. The white milk crown splash and flying droplets gracefully settle back into the glass while the milk organically swirls with vibrant pink strawberry puree and bright sunny orange marbling from top to bottom inside the glass. Fine cold condensation droplets bead naturally on the outer glass as a fresh glossy strawberry, an orange wheel slice, and a small fresh green mint sprig settle cleanly onto the rim as garnish. Smooth fluid transformation, no hard cut, no slide transition, no hands, no text.
```

## Langkah Integrasi Setelah Video Selesai
Begitu kelima file `.mp4` (atau sebagian yang sudah jadi) Bapak simpan ke `assets/raw-videos/`, cukup kabari saya (atau kirim path-nya dulu bila ingin saya inspeksi frame per frame seperti `clips 1v1.mp4` tadi). Saya akan langsung:
1. Memotong bagian ekor bila ada jeda diam (`ffmpeg` trim presisi),
2. Mengonversi seluruh klip ke WebP sequence 60fps (`prepare_flow_video.sh`),
3. Mengintegrasikannya ke panggung Three.js Warung Jus BangJamz (100% reversible saat scroll naik-turun, tetap dilengkapi section Daftar Menu putih 7 card di bawah!).
