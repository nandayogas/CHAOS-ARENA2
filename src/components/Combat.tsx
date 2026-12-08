import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { Howl } from 'howler';
import { Vector3 } from 'three';
import type { Mesh, MeshBasicMaterial } from 'three';
import { asset } from '../config/assets';
import { getBoxes } from '../game/collision';
import { rig, shotQueue } from '../game/combat';
import { controls, playerPos } from '../game/controls';
import { npcs } from '../game/npc';
import { damageNpc, damagePlayer, getGame, NPC_COUNT, SHOT_DAMAGE } from '../game/state';
import { useTileSize } from '../game/tile';

const SHOOT_SFX = new Howl({ src: [asset('audio_sfx/sfx_shoot.wav')], volume: 0.5 });
const HIT_SFX = new Howl({ src: [asset('audio_sfx/sfx_splat_hit.wav')], volume: 0.6 });
const KO_SFX = new Howl({ src: [asset('audio_sfx/sfx_ko.wav')], volume: 0.7 });
const SPLAT_PATHS = [
  'splat_decal_01.png',
  'splat_decal_02.png',
  'splat_decal_03.png',
  'splat_decal_04.png',
].map((f) => asset(`textures_splatter/${f}`));

const PAINT_COLORS = ['#ff4fa3', '#3bd3ff', '#8cff3b', '#ffd400'];
const SHOT_POOL = 24;
const SPLAT_POOL = 48;
const SHOT_SPEED = 18; // tile per detik
const SHOT_LIFE = 1.5; // detik
const SPLAT_LIFE = 30; // detik, cat bertahan lebih lama
const FIRE_COOLDOWN = 0.25; // detik
const NPC_RADIUS = 0.45; // tile
const PLAYER_RADIUS = 0.35; // tile
const UP = new Vector3(0, 1, 0);

interface Shot {
  pos: Vector3;
  vel: Vector3;
  life: number;
  active: boolean;
  owner: number;
  damage: number;
}

interface Splat {
  pos: Vector3;
  normal: Vector3;
  life: number;
  active: boolean;
}

// Peluru pemain dan NPC, splat cat, damage, dan eliminasi.
export default function Combat() {
  const tile = useTileSize();
  const { camera } = useThree();
  const textures = useTexture(SPLAT_PATHS);

  const shots = useRef<Shot[]>(
    Array.from({ length: SHOT_POOL }, () => ({
      pos: new Vector3(),
      vel: new Vector3(),
      life: 0,
      active: false,
      owner: -1,
      damage: 0,
    })),
  );
  const splats = useRef<Splat[]>(
    Array.from({ length: SPLAT_POOL }, () => ({
      pos: new Vector3(),
      normal: new Vector3(0, 1, 0),
      life: 0,
      active: false,
    })),
  );
  const shotMeshes = useRef<(Mesh | null)[]>([]);
  const splatMeshes = useRef<(Mesh | null)[]>([]);
  const cooldown = useRef(0);
  const nextShot = useRef(0);
  const nextSplat = useRef(0);
  const dir = useRef(new Vector3());
  const tmp = useRef(new Vector3());
  const tmpNormal = useRef(new Vector3());

  const spawnSplat = (pos: Vector3, normal: Vector3) => {
    const s = splats.current[nextSplat.current];
    nextSplat.current = (nextSplat.current + 1) % SPLAT_POOL;
    s.pos.copy(pos);
    s.normal.copy(normal);
    s.life = SPLAT_LIFE;
    s.active = true;
  };

  const spawnShot = (pos: Vector3, direction: Vector3, owner: number, damage: number) => {
    const s = shots.current[nextShot.current];
    nextShot.current = (nextShot.current + 1) % SHOT_POOL;
    s.pos.copy(pos);
    s.vel.copy(direction).normalize().multiplyScalar(tile * SHOT_SPEED);
    s.life = SHOT_LIFE;
    s.active = true;
    s.owner = owner;
    s.damage = damage;
    return s;
  };

  const fire = () => {
    const muzzle = rig.muzzle;
    if (!muzzle) return;
    camera.getWorldDirection(dir.current); // arah bidik = arah pandang kamera
    const origin = new Vector3();
    muzzle.getWorldPosition(origin);
    spawnShot(origin, dir.current, -1, SHOT_DAMAGE);
    SHOOT_SFX.play();
  };

  // Cek peluru terhadap NPC dan pemain. Mengembalikan true jika peluru mengenai sesuatu.
  const hitTargets = (s: Shot): boolean => {
    const game = getGame();
    for (let i = 0; i < NPC_COUNT; i++) {
      if (i === s.owner || game.npcHp[i] <= 0 || !npcs[i]) continue;
      tmp.current.set(npcs[i].pos.x, tile * 0.9, npcs[i].pos.z);
      if (s.pos.distanceTo(tmp.current) < tile * NPC_RADIUS) {
        damageNpc(i, s.damage);
        HIT_SFX.play();
        if (getGame().npcHp[i] <= 0) KO_SFX.play();
        spawnSplat(s.pos, tmpNormal.current);
        return true;
      }
    }
    if (s.owner !== -1 && game.playerHp > 0) {
      tmp.current.set(playerPos.x, playerPos.y + tile * 0.9, playerPos.z);
      if (s.pos.distanceTo(tmp.current) < tile * PLAYER_RADIUS) {
        damagePlayer(s.damage);
        HIT_SFX.play();
        return true;
      }
    }
    return false;
  };

  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05);
    cooldown.current = Math.max(0, cooldown.current - step);

    if (controls.shootHeld && cooldown.current <= 0 && getGame().phase === 'playing') {
      fire();
      cooldown.current = FIRE_COOLDOWN;
    }

    // Tembakan NPC dari antrean.
    for (;;) {
      const r = shotQueue.shift();
      if (!r) break;
      spawnShot(r.pos, r.dir, r.owner, r.damage);
    }

    const boxes = getBoxes();

    for (const s of shots.current) {
      if (!s.active) continue;
      s.life -= step;
      if (s.life <= 0) {
        s.active = false;
        continue;
      }
      s.pos.addScaledVector(s.vel, step);
      tmpNormal.current.copy(s.vel).negate().normalize();

      let done = false;
      if (s.pos.y <= 0) {
        spawnSplat(s.pos, UP);
        done = true;
      }
      if (!done && hitTargets(s)) done = true;
      if (!done && boxes.some((b) => b.containsPoint(s.pos))) {
        spawnSplat(s.pos, tmpNormal.current);
        done = true;
      }
      if (done) s.active = false;
    }

    shots.current.forEach((s, i) => {
      const m = shotMeshes.current[i];
      if (!m) return;
      m.visible = s.active;
      if (s.active) m.position.copy(s.pos);
    });

    splats.current.forEach((s, i) => {
      const m = splatMeshes.current[i];
      if (!m) return;
      if (s.active) {
        s.life -= step;
        if (s.life <= 0) s.active = false;
      }
      m.visible = s.active;
      if (s.active) {
        m.position.copy(s.pos).addScaledVector(s.normal, tile * 0.02);
        m.lookAt(m.position.clone().add(s.normal));
        (m.material as MeshBasicMaterial).opacity = Math.min(1, s.life / 3); // memudar 3 detik terakhir
      }
    });
  });

  return (
    <group>
      {Array.from({ length: SHOT_POOL }, (_, i) => (
        <mesh
          key={`shot_${i}`}
          visible={false}
          ref={(el: Mesh | null) => {
            shotMeshes.current[i] = el;
          }}
        >
          <sphereGeometry args={[tile * 0.08, 8, 8]} />
          <meshBasicMaterial color={PAINT_COLORS[i % PAINT_COLORS.length]} />
        </mesh>
      ))}
      {Array.from({ length: SPLAT_POOL }, (_, i) => (
        <mesh
          key={`splat_${i}`}
          visible={false}
          ref={(el: Mesh | null) => {
            splatMeshes.current[i] = el;
          }}
        >
          <planeGeometry args={[tile * 0.9, tile * 0.9]} />
          <meshBasicMaterial
            map={textures[i % textures.length]}
            transparent
            depthWrite={false}
            color={PAINT_COLORS[i % PAINT_COLORS.length]}
          />
        </mesh>
      ))}
    </group>
  );
}
