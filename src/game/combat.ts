import type { Object3D, Vector3 } from 'three';

// Titik keluar peluru dari senjata pemain (node Muzzle_Point). Diisi oleh Blaster.
export const rig: { muzzle: Object3D | null } = { muzzle: null };

// Antrean tembakan dari NPC. Combat mengambil dan membuat peluru dari antrean ini.
export interface ShotRequest {
  pos: Vector3;
  dir: Vector3;
  owner: number; // -1 = pemain, 0..3 = NPC
  damage: number;
}
export const shotQueue: ShotRequest[] = [];
