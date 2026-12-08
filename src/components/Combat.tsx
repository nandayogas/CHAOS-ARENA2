import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { Howl } from 'howler';
import { Vector3 } from 'three';
import type { Mesh, MeshBasicMaterial } from 'three';
import { asset } from '../config/assets';
import { SPAWN_POINTS } from '../game/arenaLayout';
import { getBoxes } from '../game/collision';
import { rig } from '../game/combat';
import { controls } from '../game/controls';
import { damageNpc, getGame, NPC_COUNT, SHOT_DAMAGE } from '../game/state';
import { useTileSize } from '../game/tile';

const SHOOT_SFX = new Howl({ src: [asset('audio_sfx/sfx_shoot.wav')], volume: 0.5 });
const HIT_SFX = new Howl({ src: [asset('audio_sfx/sfx_splat_hit.wav')], volume: 0.6 });
const SPLAT_PATHS = [
  'splat_decal_01.png',
  'splat_decal_02.png',
  'splat_decal_03.png',
  'splat_decal_04.png',
].map((f) => asset(`textures_splatter/${f}`));

const PAINT_COLORS = ['#ff4fa3', '#3bd3ff', '#8cff3b', '#ffd400'];
const SHOT_POOL = 16;
const SPLAT_POOL = 24;
const SHOT_SPEED = 18; // tile per detik
const SHOT_LIFE = 1.5; // detik
const SPLAT_LIFE = 8; // detik
const FIRE_COOLDOWN = 0.25; // detik
const NPC_RADIUS = 0.45; // dalam tile
const UP = new Vector3(0, 1, 0);

interface Shot {
  pos: Vector3;
  vel: Vector3;
  life: number;
  active: boolean;
}

interface Splat {
  pos: Vector3;
  normal: Vector3;
  life: number;
  active: boolean;
}

// Menembak, peluru, splat cat di dinding, lantai, dan NPC, serta damage ke NPC.
export default function Combat() {
  const tile = useTileSize();
  const { camera } = useThree();
  const textures = useTexture(SPLAT_PATHS);

  const shots = useRef<Shot[]>(
    Array.from({ length: SHOT_POOL }, () => ({ pos: new Vector3(), vel: new Vector3(), life: 0, active: false })),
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

  const fire = () => {
    const muzzle = rig.muzzle;
    if (!muzzle) return;
    camera.getWorldDirection(dir.current); // arah bidik = arah pandang kamera
    const s = shots.current[nextShot.current];
    nextShot.current = (nextShot.current + 1) % SHOT_POOL;
    muzzle.getWorldPosition(s.pos);
    s.vel.copy(dir.current).multiplyScalar(tile * SHOT_SPEED);
    s.life = SHOT_LIFE;
    s.active = true;
    SHOOT_SFX.play();
  };

  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05);
    cooldown.current = Math.max(0, cooldown.current - step);

    // Tembak: tekan TEMBAK atau tahan (F di keyboard) untuk tembakan beruntun.
    if (controls.shootHeld && cooldown.current <= 0) {
      fire();
      cooldown.current = FIRE_COOLDOWN;
    }

    const boxes = getBoxes();
    const game = getGame();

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

      if (!done) {
        for (let i = 0; i < NPC_COUNT; i++) {
          if (game.npcHp[i] <= 0) continue;
          const [sx, sz] = SPAWN_POINTS[i + 1];
          tmp.current.set(sx * tile, tile * 0.9, sz * tile);
          if (s.pos.distanceTo(tmp.current) < tile * NPC_RADIUS) {
            damageNpc(i, SHOT_DAMAGE);
            HIT_SFX.play();
            spawnSplat(s.pos, tmpNormal.current);
            done = true;
            break;
          }
        }
      }

      if (!done && boxes.some((b) => b.containsPoint(s.pos))) {
        spawnSplat(s.pos, tmpNormal.current);
        done = true;
      }

      if (done) s.active = false;
    }

    // Perbarui mesh peluru.
    shots.current.forEach((s, i) => {
      const m = shotMeshes.current[i];
      if (!m) return;
      m.visible = s.active;
      if (s.active) m.position.copy(s.pos);
    });

    // Perbarui splat: tempel di permukaan dan memudar setelah beberapa detik.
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
        (m.material as MeshBasicMaterial).opacity = Math.min(1, s.life);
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
