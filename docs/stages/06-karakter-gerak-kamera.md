# Tahap 6 — Karakter, Senjata, Gerak, Kamera

Status: KODE DIBUAT (belum diverifikasi build atau tampilan)

## Yang dikerjakan
- `src/game/controls.ts`: status kontrol bersama (maju, samping, lari, lompat, arah kamera) dan posisi pemain. State mutable supaya bisa dibaca tiap frame.
- `src/components/Player.tsx`: pemain memakai karakter yang dipilih. Gerak relatif kamera, lari, lompat dengan gravitasi sederhana, animasi Idle/Walking_A/Running_A, dan tabrakan lewat `resolveCircle()` dari Tahap 5.
- `src/components/FollowCamera.tsx`: kamera third-person di belakang pemain. Sudut dan tinggi bisa diubah dengan geser layar.
- `src/components/Blaster.tsx`: senjata `blaster_paint.glb` dipasang di sisi kanan tubuh, ukurannya mengikuti tinggi karakter.
- `src/components/Controls.tsx`: overlay kontrol. Joystick kiri, tombol LARI dan LOMPAT di kanan bawah, geser layar untuk memutar kamera. Di PC: WASD atau panah, Shift untuk lari, Space untuk lompat, drag mouse untuk memutar kamera.
- `src/components/GameScene.tsx`: pemain kini `Player` dan kamera `FollowCamera`. NPC tetap diam.
- `src/App.tsx`: layar arena memakai `Controls`.
- `src/index.css`: gaya untuk overlay kontrol (blok "Tahap 6").

## Kontrol
| Aksi | Mobile | PC |
|------|--------|----|
| Gerak | Joystick kiri | WASD / panah |
| Lari | Tombol LARI (tahan) | Shift |
| Lompat | Tombol LOMPAT | Space |
| Putar kamera | Geser layar (area kosong) | Drag mouse |

## Asumsi yang belum diverifikasi (cek di layar)
- Posisi senjata di tangan: memakai offset dari tinggi karakter, bukan tulang tangan. Kalau terlihat melayang atau menempel di tempat salah, sesuaikan `Blaster.tsx`.
- Arah hadap senjata dan orientasi model `blaster_paint.glb` (mungkin perlu rotasi).
- Kecepatan gerak, jarak kamera, dan tinggi lompatan terasa wajar. Angkanya ada di `Player.tsx` (dalam satuan tile).
- Nama animasi `Walking_A` dan `Running_A` ada di Knight, Barbarian, Mage, Rogue, dan Rogue_Hooded. Jika tidak ada, `AnimatedModel` memakai animasi pertama.
- Kamera tidak mengecek tembok. Di sudut arena, kamera bisa masuk ke dinding. Itu bisa diperbaiki nanti.
- NPC belum memiliki tabrakan, jadi pemain bisa berjalan menembus NPC. Ini ditangani di Tahap 8.

## Catatan untuk AI berikutnya
Tahap aktif berikutnya adalah Tahap 7 (tembak, peluru, health, damage, efek cat). Titik keluar peluru ada di node `Muzzle_Point` di `blaster_paint.glb`. Gunakan `controls.yaw` untuk arah bidik dan `playerPos` untuk posisi awal peluru. Tombol LARI dan LOMPAT sudah ada di `Controls.tsx`. Tambahkan tombol TEMBAK di sana.
