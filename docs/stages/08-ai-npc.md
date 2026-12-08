# Tahap 8 — AI NPC

Status: KODE DIBUAT (belum diverifikasi build atau tampilan)

## Yang dikerjakan
- `src/game/npc.ts`: state machine NPC: IDLE → PATROL → CHASE → ATTACK → ELIMINATED. Target terdekat dalam jarak pandang (pemain atau NPC lain). Reaksi sebelum mengejar, tembakan dengan jitter, dan pemisahan antar NPC. Parameter per tingkat kesulitan ada di `DIFF`.
- `src/components/Npcs.tsx`: empat NPC yang digerakkan AI. Animasi mengikuti state, NPC hilang saat ELIMINATED.
- `src/components/Combat.tsx`: peluru punya pemilik. Peluru pemain mengenai NPC. Peluru NPC mengenai pemain dan NPC lain (friendly fire). Antrean `shotQueue` dipakai NPC untuk menembak.
- `src/game/state.ts`: HP pemain sekarang bisa berkurang (`damagePlayer`). Tingkat kesulitan Easy/Normal/Hard bisa diganti dari tombol di HUD, dan pilihan dipertahankan saat main ulang.
- `src/components/GameScene.tsx`: menggantikan NPC diam dengan `Npcs`.

## Tingkat kesulitan
| | Easy | Normal | Hard |
|---|---|---|---|
| Kecepatan (tile/detik) | 1.6 | 2.4 | 3.0 |
| Reaksi | 1.2 detik | 0.8 detik | 0.4 detik |
| Jeda tembak | 2.0 detik | 1.3 detik | 0.9 detik |
| Damage | 10 | 15 | 20 |
| Jarak tembak | 5 tile | 6 tile | 7 tile |
| Meleset | besar | sedang | kecil |

## Asumsi yang belum diverifikasi (cek di HP)
- Animasi `Walking_D_Skeletons`, `1H_Ranged_Shoot`, `Death_C_Skeletons`, dan `Idle_Combat` ada di model skeleton. Kalau tidak ada, animasi pertama dipakai.
- Arah hadap NPC saat bergerak dan menembak sudah benar.
- NPC tidak terlalu sering menembak pemain di awal permainan.
- Performa aman dengan 4 NPC yang sama-sama menembak.

## Catatan untuk AI berikutnya
Tahap aktif berikutnya adalah Tahap 9 (HUD lengkap seperti referensi: timer, Players Left, bidikan, tombol; audio; kontrol mobile). Pemain belum punya kondisi kalah atau menang. Itu dikerjakan di Tahap 10, termasuk layar VICTORY dan DEFEAT. Saat HP pemain 0, pemain sekarang tidak bisa mati tetapi belum ada akhir permainan.
