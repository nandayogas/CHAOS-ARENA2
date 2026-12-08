import { Vector3 } from 'three';
import { ARENA_HALF } from './arenaLayout';
import { resolveCircle } from './collision';
import { shotQueue } from './combat';
import { playerPos } from './controls';
import { type Difficulty, getGame } from './state';

export type NpcState = 'IDLE' | 'PATROL' | 'CHASE' | 'ATTACK' | 'ELIMINATED';

export const TARGET_NONE = -2;
export const TARGET_PLAYER = -1;

// Parameter AI per tingkat kesulitan. Jarak dalam tile, waktu dalam detik.
export const DIFF: Record<Difficulty, { speed: number; reaction: number; cooldown: number; damage: number; range: number; sight: number; spread: number }> = {
  easy: { speed: 1.6, reaction: 1.2, cooldown: 2.0, damage: 10, range: 5, sight: 7, spread: 0.22 },
  normal: { speed: 2.4, reaction: 0.8, cooldown: 1.3, damage: 15, range: 6, sight: 9, spread: 0.12 },
  hard: { speed: 3.0, reaction: 0.4, cooldown: 0.9, damage: 20, range: 7, sight: 11, spread: 0.05 },
};

// Nama animasi skeleton. Jika tidak ada di model, AnimatedModel memakai animasi pertama.
const ANIM: Record<NpcState, string> = {
  IDLE: 'Idle_Combat',
  PATROL: 'Walking_D_Skeletons',
  CHASE: 'Walking_D_Skeletons',
  ATTACK: '1H_Ranged_Shoot',
  ELIMINATED: 'Death_C_Skeletons',
};

export interface NpcData {
  pos: Vector3;
  yaw: number;
  state: NpcState;
  timer: number; // hitung mundur diam (IDLE)
  react: number; // waktu reaksi sebelum mengejar
  cooldown: number; // jeda antar tembakan
  wander: Vector3;
  wanderSet: boolean;
  target: number;
}

export const npcs: NpcData[] = [];

export function initNpcs(tile: number, spawns: [number, number][]): void {
  npcs.length = 0;
  for (const [sx, sz] of spawns) {
    npcs.push({
      pos: new Vector3(sx * tile, 0, sz * tile),
      yaw: Math.atan2(-sx, -sz),
      state: 'IDLE',
      timer: 0.5 + Math.random() * 1.5,
      react: 0,
      cooldown: Math.random(),
      wander: new Vector3(),
      wanderSet: false,
      target: TARGET_NONE,
    });
  }
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

// Bergerak ke (tx, tz). Mengembalikan true jika sudah sampai.
function moveToward(me: NpcData, tx: number, tz: number, speed: number, dt: number, tile: number): boolean {
  const dx = tx - me.pos.x;
  const dz = tz - me.pos.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.1 * tile) return true;
  const step = Math.min(d, speed * tile * dt);
  const r = resolveCircle(me.pos.x + (dx / d) * step, me.pos.z + (dz / d) * step, tile * 0.35);
  const lim = (ARENA_HALF - 0.6) * tile;
  me.pos.x = clamp(r.x, -lim, lim);
  me.pos.z = clamp(r.z, -lim, lim);
  me.yaw = Math.atan2(dx, dz);
  return false;
}

function pickWander(me: NpcData, tile: number): void {
  const lim = (ARENA_HALF - 1) * tile;
  me.wander.set((Math.random() * 2 - 1) * lim, 0, (Math.random() * 2 - 1) * lim);
  me.wanderSet = true;
}

// Tembakan NPC: arah ke target dengan sedikit meleset sesuai tingkat kesulitan.
function fire(index: number, tx: number, tz: number, tile: number, spread: number, damage: number): void {
  const me = npcs[index];
  const origin = new Vector3(me.pos.x + Math.sin(me.yaw) * tile * 0.4, tile * 0.9, me.pos.z + Math.cos(me.yaw) * tile * 0.4);
  const dir = new Vector3(tx, tile * 0.9, tz).sub(origin).normalize();
  dir.x += (Math.random() * 2 - 1) * spread;
  dir.y += (Math.random() * 2 - 1) * spread * 0.5;
  dir.z += (Math.random() * 2 - 1) * spread;
  dir.normalize();
  shotQueue.push({ pos: origin, dir, owner: index, damage });
}

// Dorong NPC agar tidak menumpuk satu sama lain.
function separate(index: number, tile: number): void {
  const me = npcs[index];
  const min = tile * 0.7;
  for (let j = 0; j < npcs.length; j++) {
    if (j === index || getGame().npcHp[j] <= 0) continue;
    const o = npcs[j];
    const dx = me.pos.x - o.pos.x;
    const dz = me.pos.z - o.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > 1e-3 && d < min) {
      const push = (min - d) / 2;
      me.pos.x += (dx / d) * push;
      me.pos.z += (dz / d) * push;
    }
  }
}

// Satu langkah AI untuk NPC index. Mengembalikan nama animasi yang dipakai.
export function stepNpc(index: number, dt: number, tile: number): string {
  const me = npcs[index];
  const game = getGame();
  if (game.npcHp[index] <= 0) {
    me.state = 'ELIMINATED';
    return ANIM.ELIMINATED;
  }
  // Pertandingan sudah selesai: NPC berhenti dan hanya idle.
  if (game.phase !== 'playing') return ANIM.IDLE;

  const cfg = DIFF[game.difficulty];
  me.cooldown = Math.max(0, me.cooldown - dt);

  // Target terdekat dalam jarak pandang: pemain (jika masih hidup) atau NPC lain yang hidup.
  let target = TARGET_NONE;
  let best = cfg.sight * tile;
  let tx = 0;
  let tz = 0;
  if (game.playerHp > 0) {
    const d = Math.hypot(playerPos.x - me.pos.x, playerPos.z - me.pos.z);
    if (d < best) {
      best = d;
      target = TARGET_PLAYER;
      tx = playerPos.x;
      tz = playerPos.z;
    }
  }
  for (let j = 0; j < npcs.length; j++) {
    if (j === index || game.npcHp[j] <= 0) continue;
    const d = Math.hypot(npcs[j].pos.x - me.pos.x, npcs[j].pos.z - me.pos.z);
    if (d < best) {
      best = d;
      target = j;
      tx = npcs[j].pos.x;
      tz = npcs[j].pos.z;
    }
  }
  me.target = target;

  if (target !== TARGET_NONE) {
    if (me.state === 'IDLE' || me.state === 'PATROL') {
      me.react += dt;
      if (me.react >= cfg.reaction) {
        me.state = 'CHASE';
        me.react = 0;
      }
    }
    if (me.state === 'CHASE' || me.state === 'ATTACK') {
      me.yaw = Math.atan2(tx - me.pos.x, tz - me.pos.z);
      if (best <= cfg.range * tile) {
        me.state = 'ATTACK';
        if (me.cooldown <= 0) {
          fire(index, tx, tz, tile, cfg.spread, cfg.damage);
          me.cooldown = cfg.cooldown;
        }
      } else {
        me.state = 'CHASE';
        moveToward(me, tx, tz, cfg.speed, dt, tile);
      }
    }
  } else {
    me.react = 0;
    if (me.state === 'CHASE' || me.state === 'ATTACK') {
      me.state = 'PATROL';
      me.wanderSet = false;
    }
    if (me.state === 'IDLE') {
      me.timer -= dt;
      if (me.timer <= 0) {
        me.state = 'PATROL';
        me.wanderSet = false;
      }
    } else if (me.state === 'PATROL') {
      if (!me.wanderSet) pickWander(me, tile);
      if (moveToward(me, me.wander.x, me.wander.z, cfg.speed * 0.5, dt, tile)) {
        me.state = 'IDLE';
        me.timer = 1 + Math.random() * 2;
      }
    }
  }

  separate(index, tile);
  return ANIM[me.state];
}
