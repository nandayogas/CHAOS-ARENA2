import { useSyncExternalStore } from 'react';

// Status permainan: HP pemain, HP tiap NPC, waktu, dan tingkat kesulitan.
export const MAX_HP = 100;
export const SHOT_DAMAGE = 25; // 4 tembakan pemain untuk eliminasi NPC
export const NPC_COUNT = 4;
export const MATCH_TIME = 180; // detik

export type Difficulty = 'easy' | 'normal' | 'hard';
const ORDER: Difficulty[] = ['easy', 'normal', 'hard'];

export interface GameState {
  playerHp: number;
  npcHp: number[];
  timeLeft: number;
  difficulty: Difficulty;
}

let difficulty: Difficulty = 'normal'; // dipertahankan saat main ulang
const initial = (): GameState => ({
  playerHp: MAX_HP,
  npcHp: Array(NPC_COUNT).fill(MAX_HP),
  timeLeft: MATCH_TIME,
  difficulty,
});
let state: GameState = initial();
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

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
  if (state.npcHp[index] <= 0) return;
  const npcHp = [...state.npcHp];
  npcHp[index] = Math.max(0, npcHp[index] - amount);
  state = { ...state, npcHp };
  emit();
}

export function damagePlayer(amount: number): void {
  if (state.playerHp <= 0) return;
  state = { ...state, playerHp: Math.max(0, state.playerHp - amount) };
  emit();
}

export function tickTimer(seconds: number): void {
  if (state.timeLeft <= 0) return;
  state = { ...state, timeLeft: Math.max(0, state.timeLeft - seconds) };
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
