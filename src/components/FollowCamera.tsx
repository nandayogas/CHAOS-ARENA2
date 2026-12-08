import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { controls, playerPos } from '../game/controls';
import { useTileSize } from '../game/tile';

// Kamera third-person: berada di belakang pemain dan bisa diputar lewat drag layar.
export default function FollowCamera() {
  const tile = useTileSize();
  const { camera } = useThree();
  const target = useRef(new Vector3());
  const desired = useRef(new Vector3());

  useFrame(() => {
    const { yaw, pitch } = controls;
    const dist = tile * 4.2;
    target.current.set(playerPos.x, playerPos.y + tile * 1.0, playerPos.z);
    const h = Math.cos(pitch) * dist;
    desired.current.set(
      target.current.x + Math.sin(yaw) * h,
      target.current.y + Math.sin(pitch) * dist,
      target.current.z + Math.cos(yaw) * h,
    );
    camera.position.lerp(desired.current, 0.35);
    camera.lookAt(target.current);
  });

  return null;
}
