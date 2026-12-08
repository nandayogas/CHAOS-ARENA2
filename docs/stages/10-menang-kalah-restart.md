# Tahap 10 — Menang, Kalah, Main Ulang, Aset HD

Status: KODE DIBUAT (belum diverifikasi build atau tampilan. Dependensi belum bisa dipasang di lingkungan kerja, jadi `npm run build` belum dijalankan.)

## Yang dikerjakan
- `src/game/state.ts`: fase pertandingan `phase` (`playing`, `victory`, `defeat`) dan `endReason`. Kondisi akhir dihitung di satu tempat (`resolve`) setelah setiap perubahan HP atau waktu:
  - DEFEAT jika HP pemain habis.
  - VICTORY jika keempat NPC tersingkir.
  - Jika waktu habis: VICTORY jika HP pemain lebih tinggi dari NPC yang paling sehat, selain itu DEFEAT. Seri dihitung DEFEAT.
- `src/components/MatchEnd.tsx`: layar VICTORY atau DEFEAT dengan alasan, statistik (NPC tersingkir, HP tersisa, waktu main), tombol PLAY AGAIN dan MENU UTAMA.
- `src/App.tsx`: PLAY AGAIN menaikkan `round`. Tampilan arena dipasang ulang lewat `key`, jadi pemain, NPC, timer, dan status suara kembali ke awal.
- Perbaikan bug yang ditemukan saat membaca kode:
  - Setelah pertandingan selesai, pemain masih bisa bergerak, melompat, dan menembak. Sekarang input dikunci (`Player.tsx`, `Combat.tsx`).
  - Setelah pertandingan selesai, NPC masih menyerang dan menembak. Sekarang NPC berhenti di `stepNpc` (`npc.ts`).
  - Damage tetap masuk setelah pertandingan selesai. Sekarang `damagePlayer`, `damageNpc`, dan `tickTimer` berhenti saat fase bukan `playing`.
  - Suara hitung mundur 10 detik tidak diputar lagi pada main ulang karena `Hud` ikut dipasang ulang.
- Aset HD dari `CHAOS_ARENA_ASSETS_HD.zip` disalin ke `public/assets/hd/`:
  - `Cyber Knight HD` ditambahkan sebagai karakter yang bisa dipilih di layar pilih karakter (`config/characters.ts`).
  - Model HD memakai nama animasi `Idle, Run, Attack, Hit, Death`. `AnimatedModel.tsx` memetakan nama animasi lama ke nama HD (contoh: `Walking_A` dan `Running_A` ke `Run`). Nama asli tetap dicoba lebih dulu, jadi karakter lama tidak berubah.
  - Tulang tangan untuk senjata sekarang juga mengenali node `Weapon` pada rig HD.
- `src/index.css`: gaya layar hasil.

## Aset HD yang belum dipasang
Hanya Cyber Knight yang dipasang, karena itu satu-satunya karakter pemain. Aset lain sudah ada di `public/assets/hd/` tetapi belum dipakai:
- `enemy_crimson_raider_hd.glb` dan `boss_void_juggernaut_hd.glb`: menunggu keputusan apakah dipakai sebagai pengganti skeleton NPC.
- `weapon_plasma_rifle_hd.glb`, `projectile_plasma_bolt_hd.glb`, `projectile_hellfire_rocket_hd.glb`, `fx_muzzle_flash_hd.glb`: belum dipakai. Pemakaiannya mengubah senjata dan efek tembak, yang berdampak pada `Blaster.tsx` dan `Combat.tsx`.
- `castle_pillar_rune_hd.glb` dan `castle_fortress_wall_hd.glb`: belum dipakai. Pemakaiannya mengubah tata letak arena.

## Asumsi yang belum diverifikasi (cek di HP dan di browser)
- Skala Cyber Knight HD (`scale: 1` di `config/characters.ts`) pas dengan ukuran karakter lain. Model HD sekitar 2 unit tinggi, sedangkan skala Knight lama belum dihitung. Sesuaikan jika terlalu besar atau kecil.
- Senjata menempel di tangan Cyber Knight (node `Weapon`).
- Animasi `Run` terlihat wajar untuk jalan dan lari, karena HD hanya punya satu animasi gerak.
- Layar hasil tidak tertutup kontrol sentuh.
- Layar hasil tampil dengan benar di layar kecil dalam landscape.

## Catatan untuk AI berikutnya
Tahap 10 sudah selesai di kode. Langkah yang tersisa:
1. Jalankan `npm ci` lalu `npm run build` untuk memastikan kompilasi TypeScript (`noUnusedLocals` aktif) lolos.
2. Uji di HP dan browser: menang, kalah karena HP, kalah karena waktu habis, seri, dan PLAY AGAIN berkali-kali.
3. Putuskan aset HD mana yang dipasang berikutnya (lihat daftar di atas).
4. Deploy final ke GitHub Pages, lalu tandai tahap 10 SELESAI di `STATUS.md`.

## Tambahan: visual gaya referensi (Tahap A)
- `GameScene.tsx`: langit `Sky` dari drei, kabut ringan, cahaya hemisfer dan matahari hangat.
- `PaintDecor.tsx` (baru): 60 percikan cat di lantai dengan susunan tetap (seed).
- `Combat.tsx`: 48 slot splat, cat bertahan 30 detik dan memudar 3 detik terakhir.
- `Controls.tsx` dan `index.css`: tombol TEMBAK dan LOMPAT memakai ikon `icon_shoot.svg` dan `icon_jump.svg`.

Belum dikerjakan: karakter chibi (Tahap B/C), kastil berwarna dan banner, dinding berwarna.

## Tambahan: dinding dan kastil berwarna (Tahap A lanjutan)
- `Arena.tsx`: fungsi `tintScene` mewarnai material model tanpa mengubah objek lain. Dinding per sisi: utara pink, selatan biru, barat kuning, timur hijau. Kastil latar ungu-keabuan.

## Tambahan: tampilan lebih 3D (Tahap A lanjutan 2)
- Bayangan aktif (`shadows` di Canvas, `castShadow` pada cahaya matahari). Dinding, peti, karakter, dan kastil menjatuhkan bayangan (`game/render.ts`). Lantai hanya menerima bayangan.
- Tone mapping ACES agar warna lebih kaya dan tidak terlihat kusam.
- Kabut dibuat lebih jauh dan lebih tipis, jadi kastil tidak lagi pucat.
- Lantai diberi warna krem hangat. Warna dinding dibuat lebih terang agar tidak kotor.
- Percikan cat lebih besar (80 buah) dan tidak terpengaruh tone mapping.
