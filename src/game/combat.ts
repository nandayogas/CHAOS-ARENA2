import type { Object3D } from 'three';

// Titik keluar peluru dari senjata (node Muzzle_Point). Diisi oleh Blaster saat senjata dipasang.
export const rig: { muzzle: Object3D | null } = { muzzle: null };
