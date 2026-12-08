import type { Box3 } from 'three';

// Registri kotak tabrakan (AABB) untuk semua objek solid di arena.
// Dipakai di Tahap 6 (pemain) dan Tahap 8 (NPC) lewat resolveCircle().
const boxes = new Map<string, Box3>();

export function registerBox(id: string, box: Box3): void {
  boxes.set(id, box.clone());
}

export function unregisterBox(id: string): void {
  boxes.delete(id);
}

export function getBoxes(): Box3[] {
  return Array.from(boxes.values());
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

// Mendorong lingkaran (x, z) keluar dari semua kotak pada bidang XZ.
// Mengembalikan posisi baru yang tidak menembus kotak mana pun.
export function resolveCircle(x: number, z: number, radius: number): { x: number; z: number } {
  let px = x;
  let pz = z;
  for (const b of boxes.values()) {
    const cx = clamp(px, b.min.x, b.max.x);
    const cz = clamp(pz, b.min.z, b.max.z);
    const dx = px - cx;
    const dz = pz - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 >= radius * radius) continue;
    if (d2 > 1e-8) {
      const d = Math.sqrt(d2);
      const push = radius - d;
      px += (dx / d) * push;
      pz += (dz / d) * push;
    } else {
      // Pusat berada di dalam kotak: dorong ke sisi terdekat.
      const left = px - b.min.x;
      const right = b.max.x - px;
      const back = pz - b.min.z;
      const front = b.max.z - pz;
      const m = Math.min(left, right, back, front);
      if (m === left) px = b.min.x - radius;
      else if (m === right) px = b.max.x + radius;
      else if (m === back) pz = b.min.z - radius;
      else pz = b.max.z + radius;
    }
  }
  return { x: px, z: pz };
}
