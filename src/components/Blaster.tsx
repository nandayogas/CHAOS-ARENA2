import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { asset } from '../config/assets';
import { sizeOf } from '../game/tile';

const BLASTER_FILE = 'weapons_and_tools/blaster_paint.glb';

// Senjata dipasang di sisi kanan tubuh, dengan offset dari tinggi karakter.
// Belum memakai tulang tangan, jadi posisinya perlu dicek di layar.
// Node Muzzle_Point dipakai sebagai titik keluar peluru di Tahap 7.
export default function Blaster({ height }: { height: number }) {
  const gltf = useGLTF(asset(BLASTER_FILE));
  const scene = useMemo(() => gltf.scene.clone(), [gltf.scene]);
  const scale = useMemo(() => {
    const s = sizeOf(gltf.scene);
    const longest = Math.max(s.x, s.y, s.z) || 1;
    return (height * 0.3) / longest;
  }, [gltf.scene, height]);

  return (
    <group position={[height * 0.22, height * 0.5, height * 0.15]}>
      <primitive object={scene} scale={scale} />
    </group>
  );
}
