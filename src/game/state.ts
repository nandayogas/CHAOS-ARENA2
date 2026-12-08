import { useSyncExternalStore } from 'react';

// Status permainan: HP pemain, HP tiap NPC, waktu, tingkat kesulitan, dan hasil pertandingan.
export const MAX_HP = 100;
export const SHOT_DAMAGE = 25; // 4 tembakan pemain untuk eliminasi NPC
export const NPC_COUNT = 4;
export const MATCH_TIME = 180; // detik

export type Difficulty = 'easy' | 'normal' | 'hard';
export type Phase = 'playing' | 'victory' | 'defeat';
const ORDER: Difficulty[] = ['easy', 'normal', 'hard'];

export interface GameState {
  playerHp: number;
  npcHp: number[];
  timeLeft: number;
  difficulty: Difficulty;
  phase: Phase;
  endReason: string; // kosong selama pertandingan berjalan
}

let difficulty: Difficulty = 'normal'; // dipertahankan saat main ulang
const initial = (): GameState => ({
  playerHp: MAX_HP,
  npcHp: Array(NPC_COUNT).fill(MAX_HP),
  timeLeft: MATCH_TIME,
  difficulty,
  phase: 'playing',
  endReason: '',
});
let state: GameState = initial();
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

// Cek kondisi akhir setelah setiap perubahan. Urutan: HP pemain habis, lalu semua NPC habis,
// lalu waktu habis (pemain menang hanya jika HP-nya lebih tinggi dari NPC yang paling sehat).
function resolve(s: GameState): GameState {
  if (s.phase !== 'playing') return s;
  if (s.playerHp <= 0) return { ...s, phase: 'defeat', endReason: 'HP kamu habis.' };
  if (s.npcHp.every((h) => h <= 0)) {
    return { ...s, phase: 'victory', endReason: 'Semua lawan tersingkir.' };
  }
  if (s.timeLeft <= 0) {
    const healthiestNpc = Math.max(...s.npcHp);
    return s.playerHp > healthiestNpc
      ? { ...s, phase: 'victory', endReason: 'Waktu habis, HP kamu paling tinggi.' }
      : { ...s, phase: 'defeat', endReason: 'Waktu habis, HP lawan lebih tinggi.' };
  }
  return s;
}

export function getGame(): GameState {
  return state;
}

export function subscribeGame(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useGame(): GameState {
  return useSyncExternalStore(subscribeGame, getGame);
}

export function damageNpc(index: number, amount: number): void {
  if (state.phase !== 'playing' || state.npcHp[index] <= 0) return;
  const npcHp = [...state.npcHp];
  npcHp[index] = Math.max(0, npcHp[index] - amount);
  state = resolve({ ...state, npcHp });
  emit();
}

export function damagePlayer(amount: number): void {
  if (state.phase !== 'playing' || state.playerHp <= 0) return;
  state = resolve({ ...state, playerHp: Math.max(0, state.playerHp - amount) });
  emit();
}

export function tickTimer(seconds: number): void {
  if (state.phase !== 'playing' || state.timeLeft <= 0) return;
  state = resolve({ ...state, timeLeft: Math.max(0, state.timeLeft - seconds) });
  emit();
}

export function cycleDifficulty(): void {
  difficulty = ORDER[(ORDER.indexOf(difficulty) + 1) % ORDER.length];
  state = { ...state, difficulty };
  emit();
}

export function resetGame(): void {
  state = initial();
  emit();
}
