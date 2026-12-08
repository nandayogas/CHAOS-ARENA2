# Tahap 4 — Character Selection

Status: KODE DIBUAT (belum diverifikasi build atau tampilan)

## Yang dikerjakan
- `src/config/characters.ts`: daftar 5 karakter pemain (Knight, Barbarian, Mage, Rogue, Rogue Hooded), default `knight`, batas nickname 12 karakter.
- `src/components/AnimatedModel.tsx`: komponen model GLB dengan animasi. Dipakai untuk preview.
- `src/components/CharacterPreview.tsx`: Canvas kecil yang memutar karakter dengan animasi `Idle`. Model dimuat ulang saat karakter diganti (`key={file}`).
- `src/components/CharacterSelect.tsx`: layar pilih karakter dengan tombol panah kiri/kanan, nama karakter, input nickname (wajib diisi, maks 12 karakter), tombol KEMBALI dan MULAI.
- `src/App.tsx`: alur menu -> select -> placeholder. Pilihan karakter dan nickname disimpan di state App, jadi tetap ada saat kembali ke menu.
- `src/index.css`: styling layar pilih karakter.

## Keputusan
- Hanya adventurer yang bisa dipilih pemain. Skeleton disiapkan untuk NPC di Tahap 8.
- Pilihan disimpan di state React, bukan localStorage. Akan hilang saat halaman di-refresh. Penyimpanan permanen bisa ditambahkan nanti.

## Belum diverifikasi
- Skala model di preview. Jika terlalu besar atau kecil, sesuaikan `camera.position` di `CharacterPreview.tsx`.
- Apakah semua karakter menghadap sumbu yang sama saat diputar.
- Tampilan di layar kecil Android.

## Catatan untuk AI berikutnya
Tahap aktif berikutnya adalah Tahap 5 (arena 3D). Pilihan pemain ada di state `selection` di `App.tsx` (`characterId`, `nickname`). Layar `play-placeholder` akan diganti dengan adegan arena.
