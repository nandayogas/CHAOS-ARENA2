import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import { asset } from '../config/assets';
import { ARENA_HALF } from '../game/arenaLayout';
import { useTileSize } from '../game/tile';

// Percikan cat di lantai arena (Tahap 10: gaya lebih cerah seperti referensi).
const PAINT = ['#ff4fa3', '#3bd3ff', '#8cff3b', '#ffd400', '#b26bff'];
const PATHS = [1, 2, 3, 4].map((i) => asset(`textures_splatter/splat_decal_0${i}.png`));
const COUNT = 80;

// Generator acak dengan seed tetap, supaya susunan percikan sama setiap kali dibuka.
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export default function PaintDecor() {
  const tile = useTileSize();
  const textures = useTexture(PATHS);

  const items = useMemo(() => {
    const r = seeded(7);
    const lim = (ARENA_HALF - 0.4) * tile;
    return Array.from({ length: COUNT }, (_, i) => ({
      x: (r() * 2 - 1) * lim,
      z: (r() * 2 - 1) * lim,
      rot: r() * Math.PI * 2,
      size: tile * (0.9 + r() * 1.1),
      tex: Math.floor(r() * textures.length),
      color: PAINT[i % PAINT.length],
    }));
  }, [tile, textures]);

  return (
    <group>
      {items.map((it, i) => (
        <mesh key={i} position={[it.x, tile * 0.015, it.z]} rotation={[-Math.PI / 2, 0, it.rot]}>
          <planeGeometry args={[it.size, it.size]} />
          <meshBasicMaterial
            map={textures[it.tex]}
            color={it.color}
            transparent
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
