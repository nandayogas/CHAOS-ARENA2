# Tahap 5 — Arena 3D

Status: KODE DIBUAT (belum diverifikasi build atau tampilan)

## Yang dikerjakan
- `src/game/tile.ts`: `useTileSize()` mengukur ukuran tile lantai dari model asli. Semua posisi arena dihitung dalam satuan tile, jadi tidak ada angka tebakan.
- `src/game/arenaLayout.ts`: tata letak dalam satuan tile. Arena 13x13 tile (`ARENA_HALF = 6`), 8 obstacle (peti, barrel, pilar, pallet), 5 titik spawn, dan kastil sebagai latar di luar gerbang utara.
- `src/game/collision.ts`: registri kotak tabrakan (AABB) dan `resolveCircle()` untuk mendorong lingkaran keluar dari kotak. Fungsi ini belum dipakai pemain (Tahap 6) atau NPC (Tahap 8).
- `src/components/Arena.tsx`: membangun lantai, dinding keliling dengan celah gerbang di utara, obstacle, dan kastil. Setiap objek solid mendaftarkan kotaknya ke registri.
- `src/components/GameScene.tsx`: Canvas arena dengan 5 karakter diam di spawn (1 pemain, 4 skeleton NPC), menghadap ke pusat. Kamera berada di belakang pemain dan menghadap ke tengah. Kamera ini sementara, kamera third-person penuh dibuat di Tahap 6.
- `src/App.tsx`: alur menu -> select -> arena. Tombol KEMBALI kembali ke layar pilih karakter.

## Aset yang dipakai
- Lantai: `arena_prototype_blocks/Floor.gltf`
- Dinding: `arena_castle_props/wall.gltf.glb`
- Kastil: `arena_medieval_tiles/building_castle_blue.gltf`
- Obstacle: `Box_A/B/C`, `Barrel_A/B`, `Pillar_A/B`, `Pallet_Large` dari `arena_prototype_blocks`

## Asumsi yang belum diverifikasi (cek di Tahap 5 saat melihat layar)
- Pivot setiap tile di tengah (bukan di sudut). Jika tidak, lantai dan dinding akan bergeser.
- Panjang panjang dinding searah sumbu X. Jika tidak, dinding sisi timur dan barat akan salah arah.
- Tile lantai persegi (lebar X sama dengan Z). Kode mengambil nilai terbesar.
- Kastil cukup ringan untuk dirender di HP. Kalau lambat, hapus kastil.
- Obstacle tidak menutupi titik spawn. Layout sudah dibuat tidak tumpang tindih, tapi ukuran asli bisa berbeda.

## Catatan untuk AI berikutnya
Tahap aktif berikutnya adalah Tahap 6 (pemain bergerak, sprint, lompat, kamera third-person). Gunakan `resolveCircle()` dari `collision.ts` untuk tabrakan pemain. Posisi spawn ada di `SPAWN_POINTS` dan indeks 0 adalah pemain.
