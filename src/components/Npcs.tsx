import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import AnimatedModel from './AnimatedModel';
import { CHARACTERS } from '../config/assets';
import { SPAWN_POINTS } from '../game/arenaLayout';
import { initNpcs, npcs, stepNpc } from '../game/npc';
import { NPC_COUNT, useGame } from '../game/state';
import { useTileSize } from '../game/tile';

const NPC_FILES = [
  CHARACTERS.skeletonWarrior,
  CHARACTERS.skeletonMinion,
  CHARACTERS.skeletonMage,
  CHARACTERS.skeletonRogue,
];

// Satu NPC: AI menggerakkan grup, animasi mengikuti state, dan NPC hilang saat HP habis.
function NpcBody({ index }: { index: number }) {
  const tile = useTileSize();
  const game = useGame();
  const group = useRef<Group>(null);
  const [anim, setAnim] = useState('Idle_Combat');
  const lastAnim = useRef('Idle_Combat');

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const next = stepNpc(index, Math.min(dt, 0.05), tile);
    const me = npcs[index];
    g.position.copy(me.pos);
    g.rotation.y = me.yaw;
    if (next !== lastAnim.current) {
      lastAnim.current = next;
      setAnim(next);
    }
  });

  return (
    <group ref={group} visible={game.npcHp[index] > 0}>
      <AnimatedModel file={NPC_FILES[index % NPC_FILES.length]} anim={anim} />
    </group>
  );
}

// Empat NPC. Posisi awal diambil dari SPAWN_POINTS, indeks 1 sampai 4.
export default function Npcs() {
  const tile = useTileSize();
  useState(() => {
    initNpcs(tile, SPAWN_POINTS.slice(1));
    return true;
  });
  return (
    <>
      {Array.from({ length: NPC_COUNT }, (_, i) => (
        <NpcBody key={`npc_${i}`} index={i} />
      ))}
    </>
  );
}
