import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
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
    <Canvas camera={{ position: [0, 8, 12], fov: 55 }} dpr={[1, 2]}>
      <color attach="background" args={['#8fd3ff']} />
      <fog attach="fog" args={['#cdeeff', 26, 70]} />
      <Sky distance={450000} sunPosition={[8, 14, 6]} inclination={0.45} azimuth={0.25} />
      <hemisphereLight args={['#ffffff', '#ffd9a0', 0.9]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[8, 14, 6]} intensity={1.6} color="#fff2d6" />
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
