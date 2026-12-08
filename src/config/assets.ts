// Semua aset diambil dari public/assets/. BASE_URL menyesuaikan base path GitHub Pages.
export const asset = (path: string): string => `${import.meta.env.BASE_URL}assets/${path}`;

export const CHARACTERS = {
  knight: 'characters_adventurers/Knight.glb',
  barbarian: 'characters_adventurers/Barbarian.glb',
  mage: 'characters_adventurers/Mage.glb',
  rogue: 'characters_adventurers/Rogue.glb',
  rogueHooded: 'characters_adventurers/Rogue_Hooded.glb',
  skeletonWarrior: 'characters_skeletons/Skeleton_Warrior.glb',
  skeletonMinion: 'characters_skeletons/Skeleton_Minion.glb',
  skeletonMage: 'characters_skeletons/Skeleton_Mage.glb',
  skeletonRogue: 'characters_skeletons/Skeleton_Rogue.glb',
  // Aset HD (Tahap 10). Tersedia di public/assets/hd/.
  cyberKnightHd: 'hd/characters/player_cyber_knight_hd.glb',
} as const;
