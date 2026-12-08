import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import Arena from './Arena';
import AnimatedModel from './AnimatedModel';
import { CHARACTERS } from '../config/assets';
import { PLAYABLE_CHARACTERS } from '../config/characters';
import { SPAWN_POINTS } from '../game/arenaLayout';
import { useTileSize } from '../game/tile';

const NPC_FILES = [
  CHARACTERS.skeletonWarrior,
  CHARACTERS.skeletonMinion,
  CHARACTERS.skeletonMage,
  CHARACTERS.skeletonRogue,
];

// Karakter diam di titik spawn, menghadap pusat arena. Gerak dibuat di Tahap 6 dan 8.
function Fighter({ spawn, file, anim }: { spawn: [number, number]; file: string; anim: string }) {
  const tile = useTileSize();
  const [sx, sz] = spawn;
  const facing = Math.atan2(-sx, -sz);
  return (
    <group position={[sx * tile, 0, sz * tile]}>
      <AnimatedModel file={file} anim={anim} rotation={[0, facing, 0]} />
    </group>
  );
}

// Kamera third-person sementara dari belakang pemain, menghadap ke tengah arena.
function IntroCamera() {
  const tile = useTileSize();
  const { camera } = useThree();

  useEffect(() => {
    const [px, pz] = SPAWN_POINTS[0];
    const player = new Vector3(px * tile, 0, pz * tile);
    const dir = new Vector3(-player.x, 0, -player.z).normalize();
    const up = new Vector3(0, tile * 2.2, 0);
    camera.position.copy(player).addScaledVector(dir, -tile * 4).add(up);
    camera.lookAt(player.clone().addScaledVector(dir, tile * 4).add(new Vector3(0, tile * 0.8, 0)));
  }, [camera, tile]);

  return null;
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
          i === 0 ? (
            <Fighter key="player" spawn={spawn} file={playerFile} anim="Idle" />
          ) : (
            <Fighter key={`npc_${i}`} spawn={spawn} file={NPC_FILES[(i - 1) % NPC_FILES.length]} anim="Idle_Combat" />
          ),
        )}
        <IntroCamera />
      </Suspense>
    </Canvas>
  );
}

