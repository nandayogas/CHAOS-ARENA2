# Tahap 3 — Main Menu & Latar Arena 3D

Status: BUILD BERHASIL (`npm run build` exit 0 di Termux). Tampilan di browser belum dicek.

Catatan: perlu file `src/vite-env.d.ts` (`/// <reference types="vite/client" />`) agar TypeScript mengenali `import.meta.env`. File ini sudah ditambahkan.

## Yang dikerjakan
- `public/assets/`: salinan semua folder aset dari ZIP (arena_medieval_tiles, arena_castle_props, arena_prototype_blocks, characters_adventurers, characters_skeletons, weapons_and_tools, textures_splatter, audio_sfx, ui_icons). Total ±60 MB, dipakai langsung dari URL.
- `src/config/assets.ts`: helper `asset()` yang memakai `import.meta.env.BASE_URL`, jadi jalan di lokal (`/`) dan GitHub Pages (`/CHAOS-ARENA2/`). Daftar `CHARACTERS` berisi path semua karakter.
- `src/components/MenuScene.tsx`: adegan 3D latar memakai React Three Fiber.
  - Lantai: `arena_prototype_blocks/Floor.gltf` dibuat grid 7x7.
  - Dinding: `arena_castle_props/wall.gltf.glb` tiga sisi.
  - Props: `Barrel_A`, `Box_A`, `Box_B` dari arena_prototype_blocks.
  - 3 karakter animasi (Knight, Barbarian, Skeleton_Warrior) bergerak bolak-balik di sumbu X dengan animasi Walking, menghadap arah gerak.
  - Kamera berputar pelan mengelilingi arena.
- `src/components/MainMenu.tsx`: logo (crown dari `ui_icons/icon_crown.svg` + teks CHAOS ARENA), tombol PLAY, SETTINGS, HOW TO PLAY. SETTINGS berisi slider volume (belum tersambung ke audio). HOW TO PLAY berisi ringkasan aturan dan kontrol.
- `src/App.tsx`: state layar `menu` dan placeholder `play-placeholder`. PLAY sekarang hanya menampilkan placeholder, sampai Tahap 4.
- `src/index.css`: layout overlay, tombol, modal, dan safe-area untuk Android.

## Temuan dari pemeriksaan GLB (dipakai di tahap ini)
- Semua karakter adventurer dan skeleton punya banyak animasi. Nama yang tersedia termasuk `Idle`, `Walking_A`, `Walking_B`, `Running_A`, `Running_B`, `Cheer`, `Death_A`, `Death_B`, `Hit_A`, `Hit_B`, `1H_Ranged_Shoot`, `Dodge_Left`, `Block`.
- Skeleton punya tambahan `Idle_Combat`, `Taunt`, `Death_C_Skeletons`, `Walking_D_Skeletons`.
- `weapons_and_tools/blaster_paint.glb` hanya 5 KB, berisi 6 node: `Blaster_Root`, `Grip`, `Body_Main`, `Paint_Tank`, `Barrel_Tip`, `Muzzle_Point`. Tidak punya animasi dan tidak punya buffer eksternal. Node `Muzzle_Point` bisa dipakai sebagai titik keluar peluru di Tahap 7.
- Format arena campuran: `.gltf` + `.bin` (tile dan props), `.gltf.glb` (castle props), dan `.glb` (karakter).

## Belum diverifikasi (harus dicek di Tahap 5)
- Ukuran dan skala asli `Floor.gltf` dan `wall.gltf.glb`. Jika tile terlihat terlalu kecil atau besar, ubah `FLOOR_STEP` di `MenuScene.tsx`.
- Posisi props dan dinding belum diuji secara visual. Mungkin perlu penyesuaian posisi.
- Apakah karakter menghadap sumbu +Z atau -Z. Saat ini rotasi memakai asumsi +Z.
- Performa di HP Android. Jika lambat, kurangi jumlah tile lantai.

## Langkah untuk pemilik repo
1. Ganti isi repo dengan folder `chaos-arena/` terbaru (atau copy file yang berubah: `src/`, `public/assets/`, `docs/`).
2. `npm install` lalu `npm run dev`. Pastikan latar 3D dan 3 karakter tampil.
3. `npm run build`, lalu commit dan push.
4. Buka link GitHub Pages dan pastikan aset termuat (tidak ada error 404 di console).

## Catatan untuk AI berikutnya
Tahap aktif berikutnya adalah Tahap 4 (character selection). Kode PLAY saat ini ada di `App.tsx` dengan state `play-placeholder`. Ganti dengan layar character selection.
