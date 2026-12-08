# Tahap 2 — Setup Proyek & Repo GitHub

Status: SELESAI untuk build (`npm run build` berhasil di Termux, 31 modul, output dist). Deploy menunggu Pages diset ke GitHub Actions.

## Yang dikerjakan
- `package.json` dengan dependensi: React 18, Three 0.160, R3F 8, Drei 9, Rapier (`@react-three/rapier` 1.4), GSAP, Howler, TypeScript, Vite 5.
- `vite.config.ts`: `base` = `/CHAOS-ARENA2/` saat build di GitHub Actions, `/` saat dev lokal.
- `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx` (placeholder), `src/index.css`.
- `.github/workflows/deploy.yml`: build lalu deploy ke GitHub Pages saat push ke `main`.
- `.gitignore`, `README.md`.
- Folder `public/` disiapkan. Aset BELUM dipindah (dikerjakan di Tahap 3).

## Versi dependensi
Versi dipilih supaya kompatibel satu sama lain: R3F 8.16 dengan Three 0.160, dan Drei 9.105 dengan R3F 8. Jangan naikkan versi tanpa cek kompatibilitas.

## Langkah manual untuk pemilik repo
1. Salin isi folder `chaos-arena/` ke root repo `nandayogas/CHAOS-ARENA2`.
2. Jalankan `npm install` lalu `npm run dev`. Pastikan halaman CHAOS ARENA tampil.
3. Commit dan push ke `main`.
4. Di GitHub: Settings → Pages → Source = **GitHub Actions**.
5. Tunggu workflow selesai, lalu cek URL `https://nandayogas.github.io/CHAOS-ARENA2/`.

## Belum diverifikasi
- `npm install` dan `npm run build` belum dijalankan di sini (sandbox tidak punya akses jaringan ke npm).
- Jika ada error versi, perbaiki di `package.json`, lalu catat di bagian ini.

## Catatan untuk AI berikutnya
Tahap aktif berikutnya adalah Tahap 3 (main menu). Pindahkan aset dari ZIP ke `public/assets/` dan ekstrak sesuai inventaris di `01-periksa-aset.md`.
