import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { Box3 } from 'three';
import type { Group } from 'three';
import { asset } from '../config/assets';
import { registerBox, unregisterBox } from '../game/collision';
import { sizeOf, useTileSize, FLOOR_FILE } from '../game/tile';
import { ARENA_HALF, CASTLE_FILE, OBSTACLES, WALL_FILE } from '../game/arenaLayout';

interface PropProps {
  id: string;
  file: string;
  x: number;
  z: number;
  tile: number;
  rot?: number;
  scale?: number;
  solid?: boolean;
}

// Satu objek arena. Jika solid, kotaknya didaftarkan untuk tabrakan.
function Prop({ id, file, x, z, tile, rot = 0, scale = 1, solid = true }: PropProps) {
  const gltf = useGLTF(asset(file));
  const scene = useMemo(() => gltf.scene.clone(), [gltf.scene]);
  const ref = useRef<Group>(null);

  useEffect(() => {
    const g = ref.current;
    if (!g || !solid) return;
    g.updateWorldMatrix(true, true);
    registerBox(id, new Box3().setFromObject(g));
    return () => unregisterBox(id);
  }, [id, solid]);

  return (
    <group ref={ref} position={[x * tile, 0, z * tile]} rotation={[0, rot, 0]}>
      <primitive object={scene} scale={scale} />
    </group>
  );
}

const range = (from: number, to: number): number[] =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

export default function Arena() {
  const tile = useTileSize();
  const wall = useGLTF(asset(WALL_FILE));
  const castle = useGLTF(asset(CASTLE_FILE));

  // Dinding dibuat satu tile per potong, dengan skala sesuai panjang aslinya.
  const wallScale = useMemo(() => tile / (sizeOf(wall.scene).x || 1), [wall.scene, tile]);
  // Kastil sebagai latar di luar gerbang utara, tingginya sekitar 7 tile.
  const castleScale = useMemo(() => (tile * 7) / (sizeOf(castle.scene).y || 1), [castle.scene, tile]);

  const edge = ARENA_HALF + 0.5;
  const span = range(-ARENA_HALF, ARENA_HALF);

  const walls: { id: string; x: number; z: number; rot: number }[] = [];
  for (const i of span) {
    // Celah 1 tile di tengah sisi utara sebagai gerbang.
    if (i !== 0) walls.push({ id: `wall_n_${i}`, x: i, z: -edge, rot: 0 });
    walls.push({ id: `wall_s_${i}`, x: i, z: edge, rot: 0 });
    walls.push({ id: `wall_w_${i}`, x: -edge, z: i, rot: Math.PI / 2 });
    walls.push({ id: `wall_e_${i}`, x: edge, z: i, rot: Math.PI / 2 });
  }

  return (
    <group>
      {span.flatMap((x) =>
        span.map((z) => (
          <Prop key={`floor_${x}_${z}`} id={`floor_${x}_${z}`} file={FLOOR_FILE} x={x} z={z} tile={tile} solid={false} />
        )),
      )}

      {walls.map((w) => (
        <Prop
          key={w.id}
          id={w.id}
          file={WALL_FILE}
          x={w.x}
          z={w.z}
          tile={tile}
          rot={w.rot}
          scale={wallScale}
        />
      ))}

      {OBSTACLES.map((o) => (
        <Prop key={o.id} id={o.id} file={o.file} x={o.x} z={o.z} tile={tile} rot={o.rot} />
      ))}

      <group position={[0, 0, -(ARENA_HALF + 5) * tile]}>
        <primitive object={castle.scene} scale={castleScale} />
      </group>
    </group>
  );
}
