import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Arena from './Arena';
import AnimatedModel from './AnimatedModel';
import Combat from './Combat';
import FollowCamera from './FollowCamera';
import Player from './Player';
import { CHARACTERS } from '../config/assets';
import { PLAYABLE_CHARACTERS } from '../config/characters';
import { SPAWN_POINTS } from '../game/arenaLayout';
import { useGame } from '../game/state';
import { useTileSize } from '../game/tile';

const NPC_FILES = [
  CHARACTERS.skeletonWarrior,
  CHARACTERS.skeletonMinion,
  CHARACTERS.skeletonMage,
  CHARACTERS.skeletonRogue,
];

// NPC diam di titik spawn. Hilang saat HP-nya habis. Gerak dibuat di Tahap 8.
function Fighter({ index, spawn, file, anim }: { index: number; spawn: [number, number]; file: string; anim: string }) {
  const tile = useTileSize();
  const game = useGame();
  const [sx, sz] = spawn;
  const facing = Math.atan2(-sx, -sz);
  return (
    <group position={[sx * tile, 0, sz * tile]} visible={game.npcHp[index] > 0}>
      <AnimatedModel file={file} anim={anim} rotation={[0, facing, 0]} />
    </group>
  );
}

export default function GameScene({ characterId }: { characterId: string }) {
  const playerFile =
    PLAYABLE_CHARACTERS.find((c) => c.id === characterId)?.file ?? PLAYABLE_CHARACTERS[0].file;

  return (
    <Canvas camera={{ position: [0, 8, 12], fov: 55 }} dpr={[1, 2]}>
      <color attach="background" args={['#9fd8ff']} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[8, 14, 6]} intensity={1.2} />
      <Suspense fallback={null}>
        <Arena />
        {SPAWN_POINTS.map((spawn, i) =>
          i === 0 ? null : (
            <Fighter
              key={`npc_${i}`}
              index={i - 1}
              spawn={spawn}
              file={NPC_FILES[(i - 1) % NPC_FILES.length]}
              anim="Idle_Combat"
            />
          ),
        )}
        <Player file={playerFile} />
        <FollowCamera />
        <Combat />
      </Suspense>
    </Canvas>
  );
}
