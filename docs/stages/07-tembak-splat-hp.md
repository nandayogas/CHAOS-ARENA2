# Tahap 7 — Tembak, Peluru, Splat, HP, Eliminasi

Status: KODE DIBUAT (belum diverifikasi build atau tampilan)

## Yang dikerjakan
- `src/game/state.ts`: HP pemain (100) dan HP tiap NPC (100). Satu sumber kebenaran untuk HUD dan NPC. Damage per tembakan 25, jadi 4 tembakan untuk eliminasi.
- `src/game/combat.ts`: `rig.muzzle` menyimpan node `Muzzle_Point` dari senjata, diisi oleh `Blaster.tsx`.
- `src/components/Combat.tsx`: menembak lewat pool 16 peluru. Arah peluru mengikuti arah pandang kamera. Peluru mengenai NPC (damage), dinding atau kotak (splat), atau lantai (splat). Splat memakai `splat_decal_01..04.png` dan memudar setelah 8 detik. Suara memakai `sfx_shoot.wav` dan `sfx_splat_hit.wav`.
- `src/components/GameScene.tsx`: NPC hilang saat HP-nya habis.
- `src/components/Controls.tsx`: tombol TEMBAK (tahan untuk tembakan beruntun, cooldown 0.25 detik). Di PC: tahan F. HUD HP di kanan atas dan jumlah NPC tersisa.

## Asumsi yang belum diverifikasi (cek di HP)
- Peluru keluar dari ujung senjata (`Muzzle_Point`) dan terbang lurus ke tengah layar.
- Tinggi target NPC (`tile * 0.9`) dan radius hit (`NPC_RADIUS`) pas dengan tubuh skeleton.
- Splat menempel rapi di dinding dan tidak tembus.
- Performa di HP aman. Pool peluru dan splat dibatasi (16 dan 24).

## Catatan untuk AI berikutnya
Tahap aktif berikutnya adalah Tahap 8 (AI NPC: state machine IDLE → ... → ELIMINATED, difficulty Easy/Normal/Hard, NPC bergerak dan menyerang, NPC punya tabrakan). Pemain belum menerima damage (`playerHp` belum dikurangi), itu juga dikerjakan di Tahap 8. Gunakan `damageNpc` dan `getGame` dari `state.ts`.
