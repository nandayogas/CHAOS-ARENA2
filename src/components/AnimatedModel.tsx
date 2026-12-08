import { useEffect, useRef } from 'react';
import { enableShadows } from '../game/render';
import { useAnimations, useGLTF } from '@react-three/drei';
import type { Group } from 'three';
import { asset } from '../config/assets';

type Vec3 = [number, number, number];

interface Props {
  file: string;
  anim: string;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}

// Nama animasi yang dipakai kode -> nama alternatif di model HD (Idle, Run, Attack, Hit, Death).
// Nama asli tetap dicoba lebih dulu, jadi karakter lama tidak berubah.
const ANIM_ALIASES: Record<string, string[]> = {
  Walking_A: ['Run'],
  Running_A: ['Run'],
  Idle_Combat: ['Idle'],
  Walking_D_Skeletons: ['Run', 'Walking_A'],
  '1H_Ranged_Shoot': ['Attack'],
  Death_C_Skeletons: ['Death'],
};

function pickAnim(names: string[], anim: string): string {
  if (names.includes(anim)) return anim;
  for (const alt of ANIM_ALIASES[anim] ?? []) {
    if (names.includes(alt)) return alt;
  }
  return names[0];
}

// Model karakter dengan animasi. Dipakai ulang untuk preview dan adegan.
export default function AnimatedModel({
  file,
  anim,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: Props) {
  const gltf = useGLTF(asset(file));
  const group = useRef<Group>(null);
  const { actions, names } = useAnimations(gltf.animations, group);

  useEffect(() => {
    enableShadows(gltf.scene, true);
  }, [gltf.scene]);

  useEffect(() => {
    const action = actions[pickAnim(names, anim)];
    action?.reset().fadeIn(0.25).play();
    return () => {
      action?.fadeOut(0.25);
    };
  }, [actions, names, anim]);

  return (
    <group ref={group}>
      <primitive object={gltf.scene} position={position} rotation={rotation} scale={scale} />
    </group>
  );
}
