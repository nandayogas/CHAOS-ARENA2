import { Suspense, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import AnimatedModel from './AnimatedModel';

// Memutar model pelan supaya pemain bisa melihat karakter dari semua sisi.
function Turntable({ children }: { children: ReactNode }) {
  const group = useRef<Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.6;
  });
  return <group ref={group}>{children}</group>;
}

export default function CharacterPreview({ file, scale = 1 }: { file: string; scale?: number }) {
  return (
    <Canvas camera={{ position: [0, 1.6, 4.5], fov: 40 }} dpr={[1, 2]}>
      <ambientLight intensity={1} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} />
      <Suspense fallback={null}>
        <Turntable>
          {/* key memaksa model dimuat ulang saat karakter diganti */}
          <AnimatedModel key={file} file={file} anim="Idle" scale={scale} />
        </Turntable>
      </Suspense>
    </Canvas>
  );
}
