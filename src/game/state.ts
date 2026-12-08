import { useSyncExternalStore } from 'react';

// Status permainan: HP pemain dan HP tiap NPC. Satu sumber kebenaran untuk HUD dan NPC.
export const MAX_HP = 100;
export const SHOT_DAMAGE = 25; // 4 tembakan untuk eliminasi
export const NPC_COUNT = 4;

export interface GameState {
  playerHp: number;
  npcHp: number[];
}

const initial = (): GameState => ({ playerHp: MAX_HP, npcHp: Array(NPC_COUNT).fill(MAX_HP) });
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

export function resetGame(): void {
  state = initial();
  emit();
}
