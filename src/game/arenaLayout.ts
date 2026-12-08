// Tata letak arena dalam satuan tile. Pusat arena di (0, 0).
// Ukuran sebenarnya dihitung di runtime lewat useTileSize().

export const ARENA_HALF = 6; // arena berukuran (2*6+1) x (2*6+1) tile

export const WALL_FILE = 'arena_castle_props/wall.gltf.glb';
export const CASTLE_FILE = 'arena_medieval_tiles/building_castle_blue.gltf';

export interface ObstaclePlacement {
  id: string;
  file: string;
  x: number;
  z: number;
  rot: number;
}

// Peti, barrel, dan pilar sebagai tempat berlindung. Tidak ada yang dekat titik spawn.
export const OBSTACLES: ObstaclePlacement[] = [
  { id: 'box_a', file: 'arena_prototype_blocks/Box_A.gltf', x: -2, z: -2, rot: 0 },
  { id: 'box_b', file: 'arena_prototype_blocks/Box_B.gltf', x: 2, z: -2, rot: 0.4 },
  { id: 'box_c', file: 'arena_prototype_blocks/Box_C.gltf', x: -3, z: 1, rot: 0 },
  { id: 'barrel_a', file: 'arena_prototype_blocks/Barrel_A.gltf', x: -1, z: 2, rot: 0 },
  { id: 'barrel_b', file: 'arena_prototype_blocks/Barrel_B.gltf', x: 1, z: 2, rot: 0 },
  { id: 'pillar_a', file: 'arena_prototype_blocks/Pillar_A.gltf', x: 0, z: 0, rot: 0 },
  { id: 'pillar_b', file: 'arena_prototype_blocks/Pillar_B.gltf', x: 0, z: -3, rot: 0 },
  { id: 'pallet_a', file: 'arena_prototype_blocks/Pallet_Large.gltf', x: 3, z: 1, rot: Math.PI / 2 },
];

// Lima titik spawn: indeks 0 untuk pemain, 1-4 untuk NPC.
export const SPAWN_POINTS: [number, number][] = [
  [-5, -5],
  [5, -5],
  [5, 5],
  [-5, 5],
  [0, 5],
];
