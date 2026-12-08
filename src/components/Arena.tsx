import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { Box3, type Mesh, type MeshStandardMaterial, type Object3D } from 'three';
import type { Group } from 'three';
import { asset } from '../config/assets';
import { registerBox, unregisterBox } from '../game/collision';
import { enableShadows } from '../game/render';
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
  tint?: string;
}

// Mewarnai model dengan mengalikan warna material. Material diklon dulu supaya
// warna tidak ikut berubah di objek lain yang memakai model yang sama.
function tintScene(root: Object3D, hex: string): void {
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const cloned = list.map((m) => {
      const c = m.clone();
      if ('color' in c) (c as MeshStandardMaterial).color.set(hex);
      return c;
    });
    mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
  });
}

// Satu objek arena. Jika solid, kotaknya didaftarkan untuk tabrakan.
function Prop({ id, file, x, z, tile, rot = 0, scale = 1, solid = true, tint }: PropProps) {
  const gltf = useGLTF(asset(file));
  const scene = useMemo(() => {
    const s = gltf.scene.clone();
    if (tint) tintScene(s, tint);
    enableShadows(s, solid);
    return s;
  }, [gltf.scene, tint, solid]);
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

  // Kastil diberi warna ungu-keabuan seperti referensi.
  const castleScene = useMemo(() => {
    const s = castle.scene.clone();
    tintScene(s, '#c7b8f0');
    enableShadows(s, true);
    return s;
  }, [castle.scene]);

  const edge = ARENA_HALF + 0.5;
  const span = range(-ARENA_HALF, ARENA_HALF);

  // Warna tiap sisi dinding (Tahap 10: dinding berwarna seperti referensi).
  const TINT = { n: '#ffd1ea', s: '#cdf3ff', w: '#fff6b0', e: '#d6ffc2' };
  const walls: { id: string; x: number; z: number; rot: number; tint: string }[] = [];
  for (const i of span) {
    // Celah 1 tile di tengah sisi utara sebagai gerbang.
    if (i !== 0) walls.push({ id: `wall_n_${i}`, x: i, z: -edge, rot: 0, tint: TINT.n });
    walls.push({ id: `wall_s_${i}`, x: i, z: edge, rot: 0, tint: TINT.s });
    walls.push({ id: `wall_w_${i}`, x: -edge, z: i, rot: Math.PI / 2, tint: TINT.w });
    walls.push({ id: `wall_e_${i}`, x: edge, z: i, rot: Math.PI / 2, tint: TINT.e });
  }

  return (
    <group>
      {span.flatMap((x) =>
        span.map((z) => (
          <Prop key={`floor_${x}_${z}`} id={`floor_${x}_${z}`} file={FLOOR_FILE} x={x} z={z} tile={tile} solid={false} tint="#f4e6d0" />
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
          tint={w.tint}
        />
      ))}

      {OBSTACLES.map((o) => (
        <Prop key={o.id} id={o.id} file={o.file} x={o.x} z={o.z} tile={tile} rot={o.rot} />
      ))}

      <group position={[0, 0, -(ARENA_HALF + 5) * tile]}>
        <primitive object={castleScene} scale={castleScale} />
      </group>
    </group>
  );
}
