import { useEffect, useRef } from 'react';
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
    const name = names.includes(anim) ? anim : names[0];
    const action = actions[name];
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
