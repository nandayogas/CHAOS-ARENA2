import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ACESFilmicToneMapping } from 'three';
import { Sky } from '@react-three/drei';
import Arena from './Arena';
import Combat from './Combat';
import FollowCamera from './FollowCamera';
import Npcs from './Npcs';
import PaintDecor from './PaintDecor';
import Player from './Player';
import { PLAYABLE_CHARACTERS } from '../config/characters';

// Tahap 10: langit cerah, kabut ringan, dan cahaya matahari hangat (lebih dekat ke referensi).
export default function GameScene({ characterId }: { characterId: string }) {
  const character =
    PLAYABLE_CHARACTERS.find((c) => c.id === characterId) ?? PLAYABLE_CHARACTERS[0];

  return (
    <Canvas
      camera={{ position: [0, 8, 12], fov: 55 }}
      dpr={[1, 2]}
      shadows
      gl={{ toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
    >
      <color attach="background" args={['#8fd3ff']} />
      <fog attach="fog" args={['#bfe6ff', 45, 120]} />
      <Sky distance={450000} sunPosition={[8, 14, 6]} inclination={0.45} azimuth={0.25} />
      <hemisphereLight args={['#ffffff', '#ffd9a0', 0.9]} />
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[8, 14, 6]}
        intensity={1.8}
        color="#fff2d6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      >
        <orthographicCamera attach="shadow-camera" args={[-18, 18, 18, -18, 1, 60]} />
      </directionalLight>
      <Suspense fallback={null}>
        <Arena />
        <PaintDecor />
        <Npcs />
        <Player file={character.file} scale={character.scale ?? 1} />
        <FollowCamera />
        <Combat />
      </Suspense>
    </Canvas>
  );
}
