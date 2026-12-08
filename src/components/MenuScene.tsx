import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import type { Group } from 'three';
import { asset, CHARACTERS } from '../config/assets';

// Lantai dan dinding memakai props asli dari arena_prototype_blocks dan arena_castle_props.
// Ukuran tile belum diverifikasi: sesuaikan FLOOR_STEP setelah dilihat di layar (Tahap 5).
const FLOOR_STEP = 2;

function Prop({
  file,
  position,
  rotation = [0, 0, 0],
  scale = 1,
}: {
  file: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const gltf = useGLTF(asset(file));
  const scene = useMemo(() => gltf.scene.clone(), [gltf.scene]);
  return <primitive object={scene} position={position} rotation={rotation} scale={scale} />;
}

function Floor() {
  const tiles: [number, number][] = [];
  for (let x = -3; x <= 3; x++) {
    for (let z = -3; z <= 3; z++) {
      tiles.push([x * FLOOR_STEP, z * FLOOR_STEP]);
    }
  }
  return (
    <>
      {tiles.map(([x, z]) => (
        <Prop key={`${x}_${z}`} file="arena_prototype_blocks/Floor.gltf" position={[x, 0, z]} />
      ))}
      <Prop file="arena_castle_props/wall.gltf.glb" position={[0, 0, -8]} scale={2} />
      <Prop file="arena_castle_props/wall.gltf.glb" position={[-8, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={2} />
      <Prop file="arena_castle_props/wall.gltf.glb" position={[8, 0, 0]} rotation={[0, -Math.PI / 2, 0]} scale={2} />
      <Prop file="arena_prototype_blocks/Barrel_A.gltf" position={[-3, 0, -3]} />
      <Prop file="arena_prototype_blocks/Box_A.gltf" position={[3, 0, -3]} />
      <Prop file="arena_prototype_blocks/Box_B.gltf" position={[3.6, 0, -2.2]} />
    </>
  );
}

// Karakter yang bergerak bolak-balik di depan kamera.
function Actor({
  file,
  base,
  amplitude,
  speed,
  anim,
  phase = 0,
}: {
  file: string;
  base: [number, number, number];
  amplitude: number;
  speed: number;
  anim: string;
  phase?: number;
}) {
  const gltf = useGLTF(asset(file));
  const group = useRef<Group>(null);
  const { actions, names } = useAnimations(gltf.animations, group);

  useEffect(() => {
    const name = names.includes(anim) ? anim : names[0];
    const action = actions[name];
    action?.reset().fadeIn(0.3).play();
    return () => {
      action?.fadeOut(0.3);
    };
  }, [actions, names, anim]);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime() * speed + phase;
    const x = base[0] + Math.sin(t) * amplitude;
    const dx = Math.cos(t);
    group.current.position.set(x, base[1], base[2]);
    // Menghadap arah gerak.
    group.current.rotation.y = dx >= 0 ? Math.PI / 2 : -Math.PI / 2;
  });

  return (
    <group ref={group} position={base}>
      <primitive object={gltf.scene} />
    </group>
  );
}

function CameraOrbit() {
  useFrame(({ camera, clock }) => {
    const t = clock.getElapsedTime() * 0.12;
    camera.position.set(Math.sin(t) * 9, 3.5, Math.cos(t) * 9 + 2);
    camera.lookAt(0, 1, 0);
  });
  return null;
}

export default function MenuScene() {
  return (
    <Canvas
      camera={{ position: [0, 3.5, 11], fov: 45 }}
      dpr={[1, 2]}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#9fd8ff']} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[6, 10, 6]} intensity={1.2} />
      <Suspense fallback={null}>
        <Floor />
        <Actor file={CHARACTERS.knight} base={[0, 0, 0]} amplitude={3} speed={0.8} anim="Walking_A" />
        <Actor file={CHARACTERS.barbarian} base={[0, 0, 1.5]} amplitude={2.5} speed={0.7} phase={1.5} anim="Walking_B" />
        <Actor file={CHARACTERS.skeletonWarrior} base={[0, 0, -1.5]} amplitude={2} speed={0.9} phase={3} anim="Walking_A" />
      </Suspense>
      <CameraOrbit />
    </Canvas>
  );
}
