# Shot, Sightline, and Continuity Plan: Warung Jus BangJamz

## 1. Identitas Brand dan Arahan Copywriting

- **Nama Brand:** Warung Jus BangJamz
- **Tagline Utama:** Jus Segar, Paling JosJis.
- **Nada Bahasa:** Hangat, santai, lugas, dan dekat dengan keseharian anak muda Indonesia (Gen-Z yang natural, tanpa jargon klise AI dan tanpa gaya iklan kaku). Fokus pada kesegaran nyata buah petik pagi, perasan pertama, dan susu dingin murni.
- **Disiplin UI dan Tipografi (Fase Implementasi):**
  - Tanpa top navbar pada posisi awal (`p = 0`), sehingga judul monumental **WARUNG JUS BANGJAMZ** tampil penuh sebagai cinema title card dengan kedalaman Z-sandwich (latar `z-scene` di belakang judul, buah stroberi dan jeruk macro 4K di depan sebagian tepi bawah/samping huruf).
  - Saat scroll dimulai (`p > 0.04`), muncul header sudut transparan tanpa bar solid: wordmark **Warung Jus BangJamz** di kiri atas (klik kembali ke atas) dan 1 hingga 2 tombol aksi bersih di kanan atas (**Lihat Menu** dan **Pesan Sekarang**) yang membuka `<dialog>` modal.
  - Maksimal 2 keluarga font (`Bricolage Grotesque` untuk display berani dan `Plus Jakarta Sans` dengan `tabular-nums` untuk isi dan daftar harga), disiplin 3 ukuran teks isi, tanpa eyebrow/kicker di atas judul, tanpa penomoran `01/02`, dan tanpa scroll cue.

## 2. Palet Warna dan Style Anchor Seragam

### Palet Warna (Sunlit Tropical Morning Studio)
- **Latar Studio Utama:** Pale Morning Alabaster (`#F2F6F8`) bergradasi halus ke Sunlit Ice Stone (`#E4ECF0`), memberi kontras bersih dan rasa dingin segar.
- **Teks Utama (High Contrast):** Deep Charcoal Ink (`#172026`, rasio kontras WCAG AAA > 14:1 di atas latar studio).
- **Teks Sekunder:** Slate Ink (`#3D4C56`, rasio kontras > 7:1).
- **Aksen Bahan Alami:**
  - Strawberry Crimson (`#D92B3A`) untuk CTA utama dan sorotan rasa.
  - Citrus Tangerine (`#F27D16`) untuk aksen hangat jeruk segar.
  - Mint Leaf Green (`#1E7A4C`) untuk detail segar alami.
  - Cold Milk Highlight (`#F9FBFD`) untuk kilau susu (menghindari `#000000` dan `#ffffff` murni).

### Master Style Anchor (Dipakai Konsisten di Seluruh Prompt 4K)
> `crisp commercial high-speed food macro studio photograph in bright natural morning sunlight coming from upper-left at 45 degrees, airy pale ice-stone and sunlit alabaster studio cyclorama backdrop, vivid ripe ruby strawberry crimson, bright sweet tangerine orange, pure cold milk white, lush dark mint green, glossy micro water droplets, clean soft-edged studio shadows, zero white cutout rim light`

### Aturan Konsistensi Pencahayaan dan Kamera
- **Arah Cahaya:** Selalu cahaya pagi alami terang dari **kiri atas (45 derajat)** dengan fill light lembut dari kanan bawah agar bayangan tetap bersih dan tidak pekat kehitaman.
- **Sudut Kamera:** Eye-level studio food photography (0 derajat hingga sedikit -5 derajat) agar buah macro, gelas kosong, kotak susu, cipratan, dan gelas jus akhir menyatu sebagai satu pemotretan kamera yang sama.
- **Bleed RGBA (`clean-rgba`):** Menggunakan `--bleed 238,243,246` (selaras dengan latar studio terang) agar interpolasi tekstur WebGL di Three.js bebas pinggiran gelap maupun halo putih.

## 3. Peta 6 Beat Cerita, Sightline, dan Kontinuitas Gerak Three.js

Kamera Three.js bergerak mulus satu arah dari ruang udara studio bagian atas (Beat 1 dan 2) lalu turun secara vertikal menuju meja batu limestone cerah di bagian bawah frame (Beat 3 hingga 6), tanpa pemotongan mendadak dan tanpa transisi bolak-balik.

| Beat | Rentang Scroll (`p`) | Fokus Visual dan Gerak Kamera 3D | Bidang Kedalaman (`z-scene`, `z-mid`, `z-near`) | Copy Pocket dan Rencana Teks |
| :--- | :--- | :--- | :--- | :--- |
| Beat 1: Hero Cover | `0.00 - 0.16` | Extreme close-up buah stroberi utuh (kiri bawah/tengah-kiri) dan jeruk utuh (kanan bawah/tengah-kanan) dengan embun pagi, mengapit dan sedikit menumpuk tepi judul raksasa di tengah-atas. | `z-scene`: Latar studio alabaster terang (fokus 65% atas). Teks: Judul raksasa **WARUNG JUS BANGJAMZ** terjepit di antara `z-scene` dan `z-mid`. `z-mid`/`z-near`: `strawberry-whole` dan `orange-whole` dengan paralaks pointer halus. | Tanpa top navbar. Judul utama raksasa di tengah-atas (`y: 18% - 46%`), subjudul singkat "Jus Segar, Paling JosJis." di ruang tenang atas. |
| Beat 2: Belah Buah | `0.16 - 0.34` | Stroberi utuh dan jeruk utuh berputar halus lalu terbelah dua secara simetris (kiri dan kanan menjauh perlahan), memperlihatkan daging stroberi merah basah dan bulir jeruk mengilap. | `z-scene`: Latar studio tetap tenang dengan pan vertikal halus ke bawah. `z-mid`: `strawberry-half-left/right` dan `orange-half-left/right` membuka celah pandang di tengah. | Copy pocket di kiri atas atau tengah atas yang bersih (`y: 14% - 36%`). Headline: "Perasan Pertama, Tanpa Kompromi." + 1-2 kalimat tentang buah matang pohon petik pagi. |
| Beat 3: Gelas Kosong | `0.34 - 0.50` | Kamera Three.js turun menuju meja batu limestone terang. Belahan buah naik dan mengecil ke zona atas untuk bersiap jatuh; gelas kaca bening kosong masuk mulus di posisi tengah-bawah meja. | `z-scene`: Bagian bawah frame memperlihatkan permukaan meja pale limestone bersih. `z-mid`: `glass-empty` berdiri kokoh di tengah-bawah (`y: 44% - 92%`). | Copy pocket lega di area kiri atas (`x: 6% - 40%, y: 16% - 42%`), jauh dari siluet gelas di tengah-bawah. Headline: "Gelas Bening, Racikan Jujur." |
| Beat 4: Tuang Susu | `0.50 - 0.68` | Kotak susu segar masuk dari kanan atas, miring 45 derajat di atas mulut gelas, lalu aliran susu putih mulus mengalir vertikal mengisi gelas kosong. | `z-scene`: Meja dan dinding studio terang. `z-mid`: `glass-empty` (dasar) + `milk-pour-stream` (aliran vertikal di atas dan masuk ke mulut gelas). `z-near`: `milk-carton` miring di kanan atas. | Copy pocket lega di sisi kiri atas (`x: 6% - 38%, y: 18% - 44%`), berlawanan arah dengan kotak susu di kanan atas. Headline: "Susu Segar Dingin, Bikin Nagih." |
| Beat 5: Buah Masuk dan Cipratan | `0.68 - 0.84` | Kotak susu keluar ke kanan atas; potongan kecil stroberi, jeruk, dan daun mint jatuh cepat dari atas ke dalam gelas susu, memicu cipratan susu (`milk-splash`) mekar dari bibir gelas. | `z-scene`: Latar studio cerah. `z-mid`: `glass-empty` + `fruit-chunks` (terjun ke pusat gelas). `z-near`: `milk-splash` mekar dramatis di atas bibir gelas dengan tetesan susu melayang. | Copy pocket di kiri atas (`x: 6% - 38%, y: 18% - 44%`). Headline: "Cemplung Buah Asli, Segarnya Pecah." |
| Beat 6: Finale Sajian Akhir | `0.84 - 1.00` | Cipratan mereda mulus menjadi gelas jus susu stroberi jeruk akhir yang dingin berembun di sisi kanan-tengah meja, memberi ruang lega di sisi kiri untuk judul penutup dan tombol CTA modal. | `z-scene`: Latar studio dan meja limestone penuh. `z-mid`: `juice-finale-glass` berdiri kokoh di kanan-tengah (`x: 52% - 86%, y: 24% - 92%`). `z-near`: Aksen ringan potongan buah/daun di sudut sangat luar agar tetap 3 lapis. | Copy pocket sangat lega di kiri tengah (`x: 8% - 46%, y: 24% - 72%`). Headline: "Siap Coba Segarnya BangJamz?" + 1 kalimat hangat + tombol CTA **Lihat Menu dan Pesan** (buka `<dialog>`). |

## 4. Daftar Aset 4K yang Akan Digenerate

Seluruh aset digenerate berurutan pada resolusi 4K (`3840 x 2160`, rasio `16:9`) menggunakan `layer_pipeline.mjs`:

1. `bg-studio-main-3840.webp` (`--background opaque`): Latar utama studio pagi cerah + permukaan meja pale limestone di 28% bawah, dengan copy pocket 68% atas yang sangat bersih dan lega.
2. `strawberry-whole-3840.webp` (`--background transparent --ref bg_studio_main_raw.png`): Stroberi utuh extreme macro dengan embun pagi.
3. `strawberry-half-left-3840.webp` dan `strawberry-half-right-3840.webp` (dari `strawberry_halves_raw.png` via `clean-rgba --split-left --split-right`): Belahan melintang stroberi kiri dan kanan yang simetris dan seragam pencahayaannya.
4. `orange-whole-3840.webp` (`--background transparent --ref bg_studio_main_raw.png`): Jeruk manis utuh extreme macro dengan daun dan embun pagi.
5. `orange-half-left-3840.webp` dan `orange-half-right-3840.webp` (dari `orange_halves_raw.png` via `clean-rgba --split-left --split-right`): Belahan melintang jeruk kiri dan kanan dengan bulir jus transparan mengilap.
6. `glass-empty-3840.webp` (`--background transparent --ref bg_studio_main_raw.png`): Gelas kaca bening kosong bersih tampak sejajar mata.
7. `milk-carton-3840.webp` (`--background transparent --ref bg_studio_main_raw.png`): Kotak susu segar minimalis dalam posisi miring menuang ke kiri bawah.
8. `milk-pour-stream-3840.webp` (`--background transparent --ref bg_studio_main_raw.png`): Aliran tuangan susu putih segar yang halus dan mengilap.
9. `milk-splash-3840.webp` (`--background transparent --ref bg_studio_main_raw.png`): Cipratan mahkota susu putih dinamis keluar dari bibir gelas.
10. `fruit-chunks-3840.webp` (`--background transparent --ref bg_studio_main_raw.png`): Potongan kecil stroberi, segmen jeruk segar, dan daun mint untuk animasi terjun ke gelas.
11. `juice-finale-glass-3840.webp` (`--background transparent --ref bg_studio_main_raw.png`): Gelas sajian akhir jus susu stroberi jeruk dingin dengan swirl lembut dan garnish buah segar.
