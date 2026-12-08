# CHAOS ARENA — Rencana 10 Tahap

Game browser 3D single player (1 pemain + 4 NPC, Free For All, 3 menit).
Stack: React + TypeScript + Vite, Three.js, React Three Fiber, Drei, GLTFLoader, Rapier, GSAP, Howler.
Deploy: GitHub Pages lewat GitHub Actions.
Multiplayer TIDAK dikerjakan sekarang.

## Aturan kerja (untuk AI mana pun yang melanjutkan)
1. Baca `docs/STATUS.md` dulu untuk tahu tahap aktif.
2. Baca `docs/stages/<nomor>-*.md` tahap sebelumnya untuk konteks.
3. Kerjakan HANYA tahap aktif. Jangan lompat tahap.
4. Jangan ganti aset asli dari `CHAOS_ARENA_ASSETS.zip` dengan placeholder.
5. Setelah tahap selesai: isi README tahap itu, update `STATUS.md`.

## Daftar tahap

| # | Tahap | Hasil utama |
|---|-------|-------------|
| 1 | Periksa ZIP & aset | Inventaris aset, catatan format, rencana pemakaian |
| 2 | Setup proyek & repo GitHub | Vite+React+TS, dependensi, repo, GitHub Pages workflow |
| 3 | Main menu & layout dasar | Logo, background 3D, tombol PLAY/SETTINGS/HOW TO PLAY |
| 4 | Character selection | Pilih karakter, preview 3D, nickname |
| 5 | Arena 3D | Arena medieval dari aset asli, collision dasar |
| 6 | Karakter, senjata, movement, kamera | Pemain bergerak, sprint, jump, third-person |
| 7 | Shooting, projectile, health, damage, efek cat | Peluru mengenai target, splat, eliminasi |
| 8 | AI NPC (4 bot) | State machine IDLE→ELIMINATED, difficulty Easy/Normal/Hard |
| 9 | HUD, audio, kontrol mobile | HUD referensi, Howler, joystick & tombol Android |
| 10 | Kemenangan/kekalahan, restart, uji & optimasi | VICTORY/DEFEAT, PLAY AGAIN, bug fix, deploy final |

## Syarat selesai versi pertama
Website terbuka; main menu jalan; arena dimuat; karakter bergerak; kamera bisa dikontrol;
senjata menembak; peluru kena target; efek cat muncul; 4 NPC bergerak & menyerang;
NPC saling bertarung; health & eliminasi jalan; pemain bisa menang/kalah; bisa main ulang;
kontrol desktop & mobile jalan.
