import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Arena from './Arena';
import Combat from './Combat';
import FollowCamera from './FollowCamera';
import Npcs from './Npcs';
import Player from './Player';
import { PLAYABLE_CHARACTERS } from '../config/characters';

export default function GameScene({ characterId }: { characterId: string }) {
  const character =
    PLAYABLE_CHARACTERS.find((c) => c.id === characterId) ?? PLAYABLE_CHARACTERS[0];

  return (
    <Canvas camera={{ position: [0, 8, 12], fov: 55 }} dpr={[1, 2]}>
      <color attach="background" args={['#9fd8ff']} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[8, 14, 6]} intensity={1.2} />
      <Suspense fallback={null}>
        <Arena />
        <Npcs />
        <Player file={character.file} scale={character.scale ?? 1} />
        <FollowCamera />
        <Combat />
      </Suspense>
    </Canvas>
  );
}
