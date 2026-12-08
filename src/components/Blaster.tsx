import { useEffect, useMemo } from 'react';
import { createPortal } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import type { Object3D } from 'three';
import { asset } from '../config/assets';
import { rig } from '../game/combat';
import { sizeOf } from '../game/tile';

const BLASTER_FILE = 'weapons_and_tools/blaster_paint.glb';

// Penyesuaian posisi senjata di tangan. Nilai ini perkiraan dan perlu dicek di HP.
const HAND_OFFSET: [number, number, number] = [0, 0, 0];
const HAND_ROT: [number, number, number] = [0, 0, 0];

// Senjata menempel ke tulang tangan kanan (bone). Jika tulang tidak ketemu,
// senjata dipasang di offset dari tinggi karakter.
export default function Blaster({ bone, height }: { bone: Object3D | null; height: number }) {
  const gltf = useGLTF(asset(BLASTER_FILE));
  const scene = useMemo(() => gltf.scene.clone(), [gltf.scene]);
  const scale = useMemo(() => {
    const s = sizeOf(gltf.scene);
    const longest = Math.max(s.x, s.y, s.z) || 1;
    return (height * 0.3) / longest;
  }, [gltf.scene, height]);

  useEffect(() => {
    rig.muzzle = scene.getObjectByName('Muzzle_Point') ?? scene;
    return () => {
      rig.muzzle = null;
    };
  }, [scene]);

  const gun = (
    <group position={HAND_OFFSET} rotation={HAND_ROT}>
      <primitive object={scene} scale={scale} />
    </group>
  );

  if (bone) return createPortal(gun, bone);
  return <group position={[height * 0.22, height * 0.5, height * 0.15]}>{gun}</group>;
}
