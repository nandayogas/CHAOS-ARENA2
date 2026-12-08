import type { Mesh, Object3D } from 'three';

// Mengaktifkan bayangan pada semua mesh di sebuah model.
// cast = true untuk objek yang menjatuhkan bayangan (karakter, peti, dinding).
export function enableShadows(root: Object3D, cast = true): void {
  root.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    m.castShadow = cast;
    m.receiveShadow = true;
  });
}
