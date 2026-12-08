import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { Box3, Vector3, type Object3D } from 'three';
import { asset } from '../config/assets';

export const FLOOR_FILE = 'arena_prototype_blocks/Floor.gltf';

export function sizeOf(obj: Object3D): Vector3 {
  return new Box3().setFromObject(obj).getSize(new Vector3());
}

// Ukuran satu tile lantai dalam unit dunia, diukur dari model asli.
// Semua posisi arena dihitung dalam satuan tile supaya ukuran aset tidak perlu ditebak.
export function useTileSize(): number {
  const gltf = useGLTF(asset(FLOOR_FILE));
  return useMemo(() => {
    const s = sizeOf(gltf.scene);
    return Math.max(s.x, s.z) || 2;
  }, [gltf.scene]);
}
