# Daftar Prompt Image dan Video Google Flow (Nano Flow 3D): Warung Jus BangJamz

Dokumen ini disusun mengikuti workflow **nano-flow-3d** agar seluruh animasi belah buah, tuang susu, jatuhnya buah, dan cipratan susu tampil 100% alami seperti iklan komersial tanpa membakar kuota API key berbayar. Seluruh prompt image dapat dijalankan gratis lewat **Gemini Web / Whisk / ImageFX / Google Flow Image**, lalu seluruh klip video dijalankan lewat **Google Flow (Frames to Video atau Ingredients to Video)**.

## Pengaturan Proyek dan Folder Simpan

- **Rasio Aspek Utama (Video Scroll 3D):** `16:9` (Widescreen Desktop, aman juga di-crop responsif untuk mobile).
- **Rasio Aspek Card Menu (4 Buah Baru):** `16:9` (akan otomatis pas dengan rasio card `16:10` lewat `object-fit: contain` atau `cover`).
- **Folder Tujuan di Proyek (`/Users/bangjamz/Documents/antigravity/belajar threejs/contoh web 6/`):**
  - Simpan 6 keyframe berantai ke: `assets/keyframes/`
  - Simpan 4 foto buah menu baru ke: `assets/menu-fruits/`
  - Simpan 5 file video `.mp4` hasil Google Flow ke: `assets/raw-videos/`

### Master Style Anchor (Seragam di Seluruh Keyframe)
Seluruh prompt di bawah mengunci gaya kamera dan cahaya yang identik agar transisi antar klip di Google Flow mengalir tanpa kedipan (*flicker*):

> `Crisp commercial high-speed food studio photography, bright diffused natural morning sunlight from upper-left at 45 degrees, 85mm studio macro lens, sharp micro water droplets, clean soft studio shadows, zero text, zero watermark, zero hands.`

## Bagian 1: List Prompt Generate Image Keyframe Berantai (6 Keyframe Utama)

Gunakan gambar hasil sebelumnya sebagai referensi gaya (*style reference* di Whisk/Flow) jika tersedia, terutama pada Keyframe 3 sampai 6 agar bentuk gelas kaca tinggi tetap 100% identik di setiap adegan. Warna latar belakang sengaja dirancang berubah cerah per beat mengikuti konsep jus, dengan ruang kosong (*copy pocket*) yang tenang di sisi kiri/atas agar teks HTML selalu kontras tinggi.

### Keyframe 1: Hero Cover (`assets/keyframes/01-hero-start.png`)
- **Peran:** Start Frame Klip 1 (Beat 1 Hero, latar biru es cerah `#D2EEF7`, ruang atas-tengah lega untuk judul raksasa `WARUNG JUS BANGJAMZ`).
- **Prompt Siap Pakai:**
```text
Crisp commercial high-speed food studio photography, bright diffused natural morning sunlight from upper-left at 45 degrees, seamless bright icy sky-blue studio cyclorama backdrop (#D2EEF7). Extreme close-up macro of one large plump ripe ruby-red strawberry with vibrant green calyx leaves positioned in the lower-left and one large ripe sweet tangerine orange with two fresh green leaves positioned in the lower-right, both floating cleanly in mid-air with sparkling crystal-clear morning dew water droplets on their skin. Keep the entire upper 48% center of the frame completely smooth, calm, empty icy sky-blue negative space for monumental typography. 85mm studio macro lens, ultra-detailed texture, 16:9 widescreen, no text, no watermark, no hands.
```

### Keyframe 2: Buah Terbelah (`assets/keyframes/02-split-end.png`)
- **Peran:** End Frame Klip 1 sekaligus Start Frame Klip 2 (Beat 2 Belah Buah, latar kuning tropis cerah `#FFEFAD`, ruang kiri atas lega untuk teks gelap).
- **Prompt Siap Pakai:**
```text
Crisp commercial high-speed food studio photography, bright diffused natural morning sunlight from upper-left at 45 degrees, seamless bright warm sunburst yellow studio cyclorama backdrop (#FFEFAD). The same ripe ruby-red strawberry and sweet tangerine orange cleanly sliced in half in mid-air in the lower-right and lower-center of the frame, with the matching left and right halves separated slightly apart to reveal glistening scarlet strawberry flesh and glowing translucent orange citrus juice vesicles, surrounded by tiny sparkling juice droplets suspended mid-air. Keep the entire upper-left 45% of the frame completely smooth, calm, empty warm yellow negative space for typography. 85mm studio macro lens, ultra-detailed juicy cross-section texture, 16:9 widescreen, no text, no watermark, no hands.
```

### Keyframe 3: Gelas Kaca Bening Kosong (`assets/keyframes/03-glass-empty-end.png`)
- **Peran:** End Frame Klip 2 sekaligus Start Frame Klip 3 (Beat 3 Gelas Kosong, latar hijau melon-mint segar `#D2F1DD`, ruang kiri 45% lega untuk teks gelap).
- **Prompt Siap Pakai:**
```text
Crisp commercial high-speed food studio photography, bright diffused natural morning sunlight from upper-left at 45 degrees, seamless fresh pastel melon-mint green studio wall backdrop (#D2F1DD) meeting a clean horizontal pale honed limestone stone tabletop in the lower 24% of the frame. Eye-level studio shot of one tall minimalist heavy-bottomed crystal-clear empty drinking glass standing perfectly upright on the pale stone tabletop in the right-center of the frame (horizontal 64%), sparkling clean with crisp glass rim highlights and subtle natural contact shadow on the stone. Zero liquid inside the glass, zero fruit, zero props. Keep the entire left 46% of the frame completely smooth, calm, empty mint-green negative space for typography. 85mm studio lens, 16:9 widescreen, no text, no watermark, no hands.
```

### Keyframe 4: Tuang Susu Segar (`assets/keyframes/04-milk-pour-end.png`)
- **Peran:** End Frame Klip 3 sekaligus Start Frame Klip 4 (Beat 4 Tuang Susu, latar biru cobalt cerah `#1E66AB` agar susu putih menyala 100% kontras, ruang kiri 45% tenang untuk teks putih).
- **Prompt Siap Pakai:**
```text
Crisp commercial high-speed food studio photography, bright diffused natural morning sunlight from upper-left at 45 degrees, seamless vibrant rich cobalt-blue studio wall backdrop (#1E66AB) meeting a clean horizontal cool pale stone tabletop in the lower 24% of the frame. Eye-level studio shot of the exact same tall minimalist heavy-bottomed clear crystal glass standing in the exact same right-center position (horizontal 64%), now filled 70% full with thick, creamy pure-white cold fresh milk showing a gentle rippling top meniscus. A minimalist matte snow-white and pastel sky-blue gable-top milk carton (strictly zero text, zero logos) floats tilted diagonally in the upper-right pouring a smooth, glossy, continuous curved stream of pure-white milk cleanly into the center of the glass. Keep the entire left 46% of the frame completely smooth, calm, uncluttered cobalt-blue negative space for crisp white typography. 85mm studio lens, 120fps liquid clarity, 16:9 widescreen, no text, no watermark, no hands.
```

### Keyframe 5: Buah Masuk Gelas dan Cipratan Susu (`assets/keyframes/05-splash-end.png`)
- **Peran:** End Frame Klip 4 sekaligus Start Frame Klip 5 (Beat 5 Buah Jatuh dan Cipratan, latar merah berry cerah `#C9223B` agar cipratan susu putih dramatis, ruang kiri 45% tenang untuk teks putih).
- **Prompt Siap Pakai:**
```text
Crisp commercial high-speed food studio photography, bright diffused natural morning sunlight from upper-left at 45 degrees, seamless vibrant juicy berry-crimson red studio wall backdrop (#C9223B) meeting a clean horizontal pale stone tabletop in the lower 24% of the frame. Eye-level 120fps high-speed freeze-frame shot of the exact same tall crystal glass standing in the exact same right-center position (horizontal 64%) filled 75% with cold white milk beginning to swirl with fresh pink strawberry and sunny orange puree near the top. Small fresh strawberry halves, peeled juicy orange segments, and two bright green mint leaves are plunging straight into the milk mouth, triggering a crisp, proportional white milk crown splash erupting neatly upward and outward from the exact glass rim with sparkling suspended milk droplets. Zero milk carton in frame. Keep the entire left 46% of the frame completely smooth, calm, uncluttered crimson-red negative space for crisp white typography. 85mm studio lens, 16:9 widescreen, no text, no watermark, no hands.
```

### Keyframe 6: Finale Sajian Akhir (`assets/keyframes/06-finale-end.png`)
- **Peran:** End Frame Klip 5 (Beat 6 Finale Penawaran, latar peach tropis hangat `#FFE1CF` sebagai jembatan halus menuju section Menu putih, ruang kiri 45% lega untuk teks gelap dan CTA).
- **Prompt Siap Pakai:**
```text
Crisp commercial high-speed food studio photography, bright diffused natural morning sunlight from upper-left at 45 degrees, seamless warm sunlit pastel apricot-peach studio wall backdrop (#FFE1CF) meeting a clean horizontal pale honed limestone tabletop in the lower 24% of the frame. Hero eye-level product photograph of the exact same tall minimalist heavy-bottomed clear crystal glass standing in the exact same right-center position (horizontal 64%), now completely settled and filled with a mouthwatering chilled strawberry-orange milk smoothie featuring creamy coral-pink strawberry milk softly marbled with bright tangerine-orange swirls, fine cold condensation water droplets beading on the outer glass, garnished neatly on the rim with a glossy fresh strawberry, a fresh orange wheel slice, and a vibrant green mint sprig. Keep the entire left 46% of the frame completely smooth, calm, uncluttered warm peach negative space for closing headline and CTA button. 85mm studio lens, 16:9 widescreen, no text, no watermark, no hands.
```

## Bagian 2: List Prompt Generate Image High-Res untuk Buah Menu Baru

Untuk section Daftar Menu berlatar putih di bagian bawah website:
- 3 varian awal (**Stroberi Jeruk Susu JosJis**, **Stroberi Susu Murni**, dan **Jeruk Peras Pertama**) **sudah memiliki foto 4K asli** di folder `assets/layers/` sehingga tidak perlu di-generate ulang.
- Di bawah ini adalah 4 prompt high-res untuk 4 buah baru (**Mangga, Melon, Alpukat, Durian**). Tersedia dua pilihan gaya visual: **Opsi A (Foto Buah Macro Segar)** atau **Opsi B (Foto Gelas Jus Jadi Siap Minum)**, pilih salah satu agar semua kartu menu seragam dan makin menggugah selera.

### Opsi A: Foto Buah Macro Segar (Seragam dengan Stroberi Utuh dan Jeruk Utuh)

#### 1. Mangga Harum Manis (`assets/menu-fruits/menu-mangga.png`)
```text
Crisp commercial food studio photography, bright diffused natural morning sunlight from upper-left at 45 degrees, clean seamless soft pastel butter-yellow studio backdrop (#FFF7D6). Centered macro hero composition of one ripe Indonesian Harum Manis mango alongside a freshly cut golden mango cheek scored into glistening juicy cubes, fine morning water droplets on the smooth skin and bright golden flesh, one fresh green mango leaf accent, soft grounded studio shadow. Generous clean margin around subject, 85mm macro lens, 16:9, no text, no watermark.
```

#### 2. Melon Madu Segar (`assets/menu-fruits/menu-melon.png`)
```text
Crisp commercial food studio photography, bright diffused natural morning sunlight from upper-left at 45 degrees, clean seamless soft pastel mint-green studio backdrop (#E4F7E7). Centered macro hero composition of two crisp crescent wedges of ripe green honeydew melon with glistening pale emerald-green juicy flesh, fine chilled water droplets beading on the surface, paired with a fresh dark-green mint sprig, soft grounded studio shadow. Generous clean margin around subject, 85mm macro lens, 16:9, no text, no watermark.
```

#### 3. Alpukat Mentega Creamy (`assets/menu-fruits/menu-alpukat.png`)
```text
Crisp commercial food studio photography, bright diffused natural morning sunlight from upper-left at 45 degrees, clean seamless soft pastel sage-cream studio backdrop (#EAF4DF). Centered macro hero composition of a perfectly ripe Indonesian butter avocado (alpukat mentega) cleanly halved, showing velvety rich golden-yellow to lush green creamy flesh and one glossy rich brown pit resting cleanly inside the half, tiny crisp dew droplets on the dark green skin, soft grounded studio shadow. Generous clean margin around subject, 85mm macro lens, 16:9, no text, no watermark.
```

#### 4. Durian Montong Lumer (`assets/menu-fruits/menu-durian.png`)
```text
Crisp commercial food studio photography, bright diffused natural morning sunlight from upper-left at 45 degrees, clean seamless soft warm cream-yellow studio backdrop (#FBF4DA). Centered macro hero composition of two plump, thick, glossy golden-butter yellow Montong durian flesh lobes (daging durian montong tebal) resting neatly on a minimalist clean pale ceramic dish, showcasing soft silky creamy texture with sunlit specular highlights, soft studio shadow. Generous clean margin around subject, 85mm macro lens, 16:9, no text, no watermark.
```

### Opsi B (Alternatif): Foto Gelas Jus Jadi untuk 4 Varian Baru (Jika Ingin Semua Card Menampilkan Gelas Jus)

Jika Bapak ingin semua 7 card menu tampil sebagai **gelas jus dingin siap minum** (selaras dengan gelas `juice-finale-glass`), cukup ganti prompt di atas memakai template seragam ini:
- **Mangga (`assets/menu-fruits/menu-mangga.png`):** `Crisp commercial food studio photography, bright upper-left 45-degree morning light, seamless soft pastel yellow backdrop (#FFF7D6). Centered tall minimalist clear crystal glass filled with thick velvety golden Harum Manis mango milk juice, chilled condensation droplets on glass, topped with diced fresh mango cubes and a mint sprig on the rim, clean studio shadow, 16:9, no text.`
- **Melon (`assets/menu-fruits/menu-melon.png`):** `Crisp commercial food studio photography, bright upper-left 45-degree morning light, seamless soft pastel mint backdrop (#E4F7E7). Centered tall minimalist clear crystal glass filled with refreshing frosty pale-green honeydew melon juice, chilled condensation droplets on glass, garnished with a crisp green melon wedge and fresh mint sprig on the rim, clean studio shadow, 16:9, no text.`
- **Alpukat (`assets/menu-fruits/menu-alpukat.png`):** `Crisp commercial food studio photography, bright upper-left 45-degree morning light, seamless soft pastel sage-cream backdrop (#EAF4DF). Centered tall minimalist clear crystal glass filled with thick creamy butter avocado smoothie marbled inside the glass with subtle dark chocolate drizzle swirls, chilled condensation droplets, topped with a clean avocado slice on the rim, clean studio shadow, 16:9, no text.`
- **Durian (`assets/menu-fruits/menu-durian.png`):** `Crisp commercial food studio photography, bright upper-left 45-degree morning light, seamless soft warm butter-cream backdrop (#FBF4DA). Centered tall minimalist clear crystal glass filled with thick rich creamy golden-ivory Montong durian milk shake, chilled condensation droplets on glass, crowned with a generous scoop of golden durian flesh on top, clean studio shadow, 16:9, no text.`

## Bagian 3: Panduan dan List Prompt Video Google Flow

### Pilihan 1 (Direkomendasikan): Mode Start-End (*Frames to Video*) Berantai

Buka **Google Flow**, buat proyek baru dengan rasio **`16:9`**, pilih mode **Frames to Video**, lalu unggah pasangan gambar secara berantai sesuai tabel di bawah. **End Frame klip sebelumnya selalu menjadi Start Frame klip berikutnya** agar hasil scroll terasa satu aliran kamera mulus.

| Klip | Nama File Simpan (`assets/raw-videos/`) | Start Frame | End Frame | Transisi Warna Latar |
| :--- | :--- | :--- | :--- | :--- |
| Klip 1 | `01-split.mp4` | `01-hero-start.png` | `02-split-end.png` | Biru Es -> Kuning Tropis |
| Klip 2 | `02-to-glass.mp4` | `02-split-end.png` | `03-glass-empty-end.png` | Kuning Tropis -> Hijau Mint |
| Klip 3 | `03-pour-milk.mp4` | `03-glass-empty-end.png` | `04-milk-pour-end.png` | Hijau Mint -> Biru Cobalt |
| Klip 4 | `04-fruit-splash.mp4` | `04-milk-pour-end.png` | `05-splash-end.png` | Biru Cobalt -> Merah Berry |
| Klip 5 | `05-to-finale.mp4` | `05-splash-end.png` | `06-finale-end.png` | Merah Berry -> Peach Hangat |

#### Prompt Klip 1 (`01-split.mp4`): Buah Utuh Terbelah di Udara
- **Pasangan Keyframe:** Start = `01-hero-start.png` -> End = `02-split-end.png`
```text
Smooth continuous commercial studio motion. The whole ripe strawberry and whole tangerine orange glide slightly inward and cleanly slice open down the middle in mid-air without any visible knife, their matching left and right halves separating smoothly outward in 120fps slow motion to reveal glistening wet strawberry flesh and translucent orange juice vesicles with tiny sparkling droplets spraying outward. The seamless studio background transitions smoothly and evenly from bright icy sky-blue to warm sunburst yellow while upper-left morning sunlight stays consistent. Stable camera, left upper area stays completely empty, no extra hands, no sudden morphing, no flickering, no text.
```

#### Prompt Klip 2 (`02-to-glass.mp4`): Kamera Turun Menuju Gelas Kosong
- **Pasangan Keyframe:** Start = `02-split-end.png` -> End = `03-glass-empty-end.png`
```text
Smooth continuous vertical camera tilt and descent downward in a bright commercial food studio. The sliced strawberry and orange halves drift gracefully upward out of the top frame as the camera descends smoothly to eye level, revealing the clean pale honed limestone tabletop with the empty crystal-clear tall glass resting cleanly in the right-center. The seamless background color smoothly shifts from warm yellow to fresh pastel mint green with consistent upper-left 45-degree morning sunlight. Keep the left half of the frame completely uncluttered, no object morphing, no extra hands, no flickering, no text.
```

#### Prompt Klip 3 (`03-pour-milk.mp4`): Kotak Susu Masuk dan Menuang Susu Mengisi Gelas
- **Pasangan Keyframe:** Start = `03-glass-empty-end.png` -> End = `04-milk-pour-end.png`
```text
Smooth continuous commercial studio fluid motion. Camera remains completely locked at eye level on the tall crystal-clear empty glass in the right-center. A clean minimalist white and pastel blue milk carton enters gracefully from the upper-right, tilts naturally to a pouring angle above the glass rim, and pours a silky, glossy continuous stream of cold pure-white milk straight down into the glass. The milk realistically splashes softly at the bottom and rises steadily inside the transparent glass until 70% full with gentle creamy surface ripples. Meanwhile the studio wall smoothly shifts from pastel mint green into rich vibrant cobalt blue so the white milk stands out crisply. 120fps fluid realism, stable camera, keep left half clean, no extra hands, no text on carton, no morphing.
```

#### Prompt Klip 4 (`04-fruit-splash.mp4`): Potongan Buah Jatuh ke Susu dan Cipratan Proporsional
- **Pasangan Keyframe:** Start = `04-milk-pour-end.png` -> End = `05-splash-end.png`
```text
Smooth continuous high-speed 120fps commercial studio fluid action. Camera stays locked at eye level on the milk-filled glass in the right-center. The milk carton tilts upright, stops pouring cleanly, and exits out the upper-right edge. Immediately after, fresh small strawberry halves, peeled translucent orange segments, and two bright green mint leaves tumble naturally from above under gravity and plunge straight into the cold white milk inside the glass. On impact, a crisp, realistic white milk crown splash erupts neatly upward and outward from the glass rim with sparkling suspended droplets, proportional to the glass width, while soft pink strawberry and orange puree swirls begin blooming inside the upper milk. The studio backdrop smoothly transitions from cobalt blue to vibrant berry-crimson red. Keep left half clean, no extra hands, no sudden morphing, no text.
```

#### Prompt Klip 5 (`05-to-finale.mp4`): Cipratan Mereda Menjadi Sajian Akhir Jus
- **Pasangan Keyframe:** Start = `05-splash-end.png` -> End = `06-finale-end.png`
```text
Smooth continuous commercial studio motion. Camera holds steady with a very subtle slow pull-back framing the tall glass in the right-center. The erupting milk crown splash and flying droplets settle gracefully back into the glass as the creamy white milk, ruby strawberry puree, and bright orange juice swirl together organically inside the glass into a chilled marbled coral-pink and orange smoothie. Fine cold condensation droplets form on the outer glass while a fresh strawberry, orange wheel slice, and green mint sprig settle cleanly onto the glass rim as garnish. The seamless studio wall shifts warmly from berry-crimson red to sunlit pastel apricot-peach with soft morning daylight. Keep left half uncluttered, no extra hands, no flickering, no text.
```

### Pilihan 2 (Alternatif Cepat): Mode `@` Mention (*Ingredients to Video*) Memakai Aset 4K yang Sudah Ada

Jika Bapak ingin langsung mencoba adegan tuang susu dan cipratan buah di Google Flow **tanpa men-generate Keyframe 1 sampai 6 dulu**, Bapak bisa langsung mengunggah file PNG mentah yang sudah ada di folder `work/` ke panel *Ingredients* Google Flow dan memberi tag pendek berikut:
- `@stroberi` -> `work/strawberry_whole_raw.png`
- `@stroberi_belah` -> `work/strawberry_halves_raw.png`
- `@jeruk` -> `work/orange_whole_raw.png`
- `@gelas` -> `work/glass_empty_raw.png`
- `@kotak_susu` -> `work/milk_carton_raw.png`
- `@jus_akhir` -> `work/juice_finale_glass_raw.png`

Contoh prompt Google Flow mode `@` Mention (rasio `16:9`):
- **Aksi Tuang Susu (`03-pour-milk.mp4`):**
  `Eye-level commercial studio shot on a clean pale limestone tabletop against a vibrant cobalt-blue studio wall, keeping the left 45% of the frame completely empty. @gelas stands upright in the right-center. @kotak_susu enters from the upper-right, tilts smoothly over @gelas, and pours a continuous glossy stream of cold white milk that realistically fills @gelas up to 70% full with gentle creamy ripples. Bright upper-left 45-degree morning light, 120fps fluid realism, stable camera, no extra hands, no text.`
- **Aksi Buah Jatuh dan Cipratan (`04-fruit-splash.mp4`):**
  `Eye-level 120fps commercial studio shot on a clean pale limestone tabletop against a vibrant berry-crimson red studio wall, keeping the left 45% empty. Small fresh pieces of @stroberi, peeled segments of @jeruk, and fresh green mint leaves drop naturally from above into @gelas filled with cold white milk in the right-center, triggering a realistic proportional white milk crown splash bursting upward from the rim of @gelas and swirling smoothly into the chilled marbled smoothie look of @jus_akhir. Consistent upper-left morning light, stable camera, no extra hands, no text.`

## Bagian 4: Saran Tweak Cepat Jika Hasil Google Flow Belum Konsisten

1. **Klip 2 (`02-to-glass.mp4`) mengalami morphing aneh (buah berubah jadi gelas):**
   - Penyebab: Flow mencoba mengubah bentuk buah langsung menjadi gelas karena jarak komposisi jauh.
   - Solusi: Tambahkan kalimat tegas di awal prompt Klip 2: `Strict cut-free vertical camera pan downward. The fruit halves float completely out past the top border BEFORE the empty glass enters from the bottom border. Do NOT morph fruit into glass.`
2. **Posisi gelas sedikit bergeser antar Klip 3, 4, dan 5:**
   - Solusi: Pastikan setiap kali membuat Keyframe 4, 5, dan 6 di Gemini Web / Whisk, unggah `03-glass-empty-end.png` sebagai referensi komposisi agar posisi gelas tetap terkunci di koordinat kanan-tengah (`x: 64%`).
3. **Warna latar belakang berkedip saat peralihan antar warna:**
   - Solusi: Jika perpindahan warna di Flow terasa terlalu cepat, Bapak bisa membuat seluruh keyframe dengan **satu latar terang seragam** terlebih dahulu, lalu biarkan warna cerah di-tint halus lewat shader Three.js atau crossfade 6% di kode kita nanti.
4. **Cairan susu atau cipratan bergerak terlalu cepat:**
   - Solusi: Pertahankan frasa `120fps ultra slow-motion fluid physics` di prompt Flow; nanti di Three.js kita juga bisa memperpanjang rentang scroll khusus pada segmen Klip 3 dan Klip 4 agar gerakan susu bisa dinikmati perlahan frame demi frame.

## Langkah Selanjutnya Setelah Video Flow Selesai

1. Simpan seluruh `.mp4` hasil Google Flow ke folder:
   `/Users/bangjamz/Documents/antigravity/belajar threejs/contoh web 6/assets/raw-videos/`
2. Simpan 4 gambar buah menu baru ke folder:
   `/Users/bangjamz/Documents/antigravity/belajar threejs/contoh web 6/assets/menu-fruits/`
3. Kabari saya jika file sudah siap. Saya akan langsung menjalankan skrip `ffmpeg` dari skill `nano-flow-3d` untuk mengubah video menjadi sequence WebP 60fps tanpa lag:
   ```bash
   MAX_WIDTH=1920 bash /Users/bangjamz/.gemini/config/skills/nano-flow-3d/scripts/prepare_flow_video.sh \
     "/Users/bangjamz/Documents/antigravity/belajar threejs/contoh web 6/assets/raw-videos" \
     "/Users/bangjamz/Documents/antigravity/belajar threejs/contoh web 6/assets/sequences" \
     sequence
   ```
4. Setelah itu saya integrasikan seluruh sequence video Flow yang mengalir alami dan 4 foto buah menu high-res tersebut ke dalam stage Three.js Warung Jus BangJamz (tetap 100% reversible saat scroll naik-turun, lengkap dengan partikel 3D dan QA kontras WCAG).
