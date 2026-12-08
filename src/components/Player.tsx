import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import type { Group, Object3D } from 'three';
import { Howl } from 'howler';
import AnimatedModel from './AnimatedModel';
import Blaster from './Blaster';
import { asset } from '../config/assets';
import { SPAWN_POINTS } from '../game/arenaLayout';
import { resolveCircle } from '../game/collision';
import { controls, playerPos } from '../game/controls';
import { getGame } from '../game/state';
import { sizeOf, useTileSize } from '../game/tile';

type Anim = 'Idle' | 'Walking_A' | 'Running_A';

const WALK_SPEED = 3; // tile per detik
const SPRINT_SPEED = 5.5; // tile per detik
const JUMP_SPEED = 7; // tile per detik
const GRAVITY = 18; // tile per detik kuadrat
const RADIUS = 0.28; // radius tabrakan pemain, dalam tile

// Cari tulang tangan kanan di model karakter (nama umum: handslotr, hand_r, right hand).
function findHand(root: Object3D): Object3D | null {
  let found: Object3D | null = null;
  root.traverse((o) => {
    if (!found && /handslot\.?r\b|hand[_.]?r\b|right.?hand|^weapon$/i.test(o.name)) found = o;
  });
  return found;
}

const JUMP_SFX = new Howl({ src: [asset('audio_sfx/sfx_jump.wav')], volume: 0.5 });

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

// Pemain: gerak relatif kamera, lari, lompat, dan tabrakan dengan kotak arena.
export default function Player({ file, scale = 1 }: { file: string; scale?: number }) {
  const tile = useTileSize();
  const gltf = useGLTF(asset(file));
  const height = useMemo(
    () => (sizeOf(gltf.scene).y || tile * 2) * scale,
    [gltf.scene, tile, scale],
  );
  const hand = useMemo(() => findHand(gltf.scene), [gltf.scene]);

  const root = useRef<Group>(null);
  const vy = useRef(0);
  const grounded = useRef(true);
  const lastAnim = useRef<Anim>('Idle');
  const [anim, setAnim] = useState<Anim>('Idle');

  const [sx, sz] = SPAWN_POINTS[0];
  const facing0 = Math.atan2(-sx, -sz); // menghadap pusat arena
  const initPos = useMemo<[number, number, number]>(() => [sx * tile, 0, sz * tile], [sx, sz, tile]);
  const initRot = useMemo<[number, number, number]>(() => [0, facing0, 0], [facing0]);

  useEffect(() => {
    // Kamera berada di belakang pemain, menghadap arah yang sama dengan pemain.
    controls.yaw = facing0 + Math.PI;
    playerPos.x = initPos[0];
    playerPos.y = 0;
    playerPos.z = initPos[2];
  }, [facing0, initPos]);

  useFrame((_, dt) => {
    const g = root.current;
    if (!g) return;
    const step = Math.min(dt, 0.05);

    // Arah maju dan kanan relatif kamera. Kamera di belakang pemain: maju = arah hadap.
    const { yaw } = controls;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const rx = Math.cos(yaw), rz = -Math.sin(yaw);

    // Input dikunci saat pertandingan sudah selesai (VICTORY/DEFEAT).
    const playing = getGame().phase === 'playing';
    const mx = playing ? clamp(controls.strafe, -1, 1) : 0;
    const mz = playing ? clamp(controls.forward, -1, 1) : 0;
    let dx = fx * mz + rx * mx;
    let dz = fz * mz + rz * mx;
    const len = Math.hypot(dx, dz);
    const mag = Math.min(len, 1);
    if (len > 1e-3) {
      dx /= len;
      dz /= len;
    }

    const sprinting = controls.sprintKey || controls.sprintBtn;
    if (mag > 0.05) {
      const speed = tile * (sprinting ? SPRINT_SPEED : WALK_SPEED) * mag;
      g.rotation.y = Math.atan2(dx, dz);
      const r = resolveCircle(
        g.position.x + dx * speed * step,
        g.position.z + dz * speed * step,
        tile * RADIUS,
      );
      g.position.x = r.x;
      g.position.z = r.z;
    }

    // Lompat: hanya saat di tanah.
    if (playing && controls.jumpQueued && grounded.current) {
      vy.current = tile * JUMP_SPEED;
      grounded.current = false;
      JUMP_SFX.play();
    }
    controls.jumpQueued = false;
    if (!grounded.current) {
      vy.current -= tile * GRAVITY * step;
      g.position.y += vy.current * step;
      if (g.position.y <= 0) {
        g.position.y = 0;
        vy.current = 0;
        grounded.current = true;
      }
    }

    // Animasi: saat di udara tetap memakai animasi terakhir.
    const next: Anim = !grounded.current
      ? lastAnim.current
      : mag < 0.05
        ? 'Idle'
        : sprinting
          ? 'Running_A'
          : 'Walking_A';
    if (next !== lastAnim.current) {
      lastAnim.current = next;
      setAnim(next);
    }

    playerPos.x = g.position.x;
    playerPos.y = g.position.y;
    playerPos.z = g.position.z;
  });

  return (
    <group ref={root} position={initPos} rotation={initRot}>
      <AnimatedModel file={file} anim={anim} scale={scale} />
      <Blaster bone={hand} height={height} />
    </group>
  );
}
