# Tahap 9 — HUD, Audio, Kontrol Mobile, Landscape

Status: KODE DIBUAT (belum diverifikasi build atau tampilan)

## Yang dikerjakan
- `src/components/Hud.tsx`: HUD seperti referensi. Logo CHAOS ARENA (ikon mahkota), timer 3:00 yang berjalan mundur, Players Left (pemain + NPC yang masih hidup), bidikan dari `crosshair.png`, dan bar HP di bawah. Suara countdown diputar saat 10 detik terakhir.
- `src/game/state.ts`: `timeLeft` dan `tickTimer()`. Waktu dimulai 180 detik.
- `src/App.tsx`: saat masuk arena, aplikasi mencoba layar penuh dan mengunci landscape (`enterLandscape`). Dipanggil dari klik, karena browser mewajibkan itu.
- `src/index.css`: di layar portrait, layar arena diputar 90 derajat dengan CSS. Ini cadangan kalau browser tidak mengizinkan kunci orientasi.
- `src/components/Controls.tsx`: koordinat sentuhan ikut diputar saat layar diputar CSS, supaya joystick dan geser kamera tetap benar. Tombol KESULITAN pindah ke atas.
- Audio: `sfx_jump.wav` saat lompat, `sfx_ko.wav` saat NPC tereliminasi, `sfx_countdown.wav` di 10 detik terakhir.

## Yang belum dikerjakan
- Tekstur HD 1-2K. Tekstur harus disediakan dari aset yang kamu punya lisensinya. Aset itu akan dipasang sebagai pengganti tekstur yang ada.
- Ikon tombol (LARI, LOMPAT, TEMBAK) masih berupa teks. Ikon `icon_jump.svg` dan `icon_shoot.svg` bisa dipakai nanti.

## Asumsi yang belum diverifikasi (cek di HP)
- Di HP Android, layar penuh dan kunci landscape berhasil. Kalau tidak, cadangan CSS yang memutar layar dipakai.
- Joystick dan geser kamera terasa benar saat layar diputar.
- Posisi HUD tidak menutupi tombol atau joystick.
- Timer dan Players Left berjalan benar.

## Catatan untuk AI berikutnya
Tahap aktif berikutnya adalah Tahap 10 (menang atau kalah, main ulang, uji, optimasi, dan deploy final). Kondisi VICTORY saat NPC habis, DEFEAT saat HP pemain habis atau waktu habis, dan tombol PLAY AGAIN dibuat di sana.
