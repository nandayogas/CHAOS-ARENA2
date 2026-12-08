import { CHARACTERS } from './assets';

export interface CharacterDef {
  id: string;
  name: string;
  file: string;
  scale?: number; // pengali ukuran model, default 1
}

// Karakter yang bisa dipilih pemain. Skeleton dipakai sebagai NPC.
export const PLAYABLE_CHARACTERS: CharacterDef[] = [
  { id: 'knight', name: 'Knight', file: CHARACTERS.knight },
  { id: 'barbarian', name: 'Barbarian', file: CHARACTERS.barbarian },
  { id: 'mage', name: 'Mage', file: CHARACTERS.mage },
  { id: 'rogue', name: 'Rogue', file: CHARACTERS.rogue },
  { id: 'rogueHooded', name: 'Rogue Hooded', file: CHARACTERS.rogueHooded },
  // Model HD dengan animasi Idle, Run, Attack, Hit, Death. Skala perlu dicek di HP.
  { id: 'cyberKnightHd', name: 'Cyber Knight HD', file: CHARACTERS.cyberKnightHd, scale: 1 },
];

export const DEFAULT_CHARACTER_ID = 'knight';
export const NICKNAME_MAX = 12;
