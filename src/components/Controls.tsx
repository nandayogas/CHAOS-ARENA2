import { useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { controls, resetControls } from '../game/controls';
import { cycleDifficulty, resetGame, useGame } from '../game/state';

const JOY_RADIUS = 56;
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const stop = (e: ReactPointerEvent<HTMLElement>) => e.stopPropagation();

// Gabungkan input keyboard dan joystick ke status kontrol.
function applyAxes(keys: Set<string>, joy: { f: number; s: number }) {
  const kf =
    (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const ks =
    (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  controls.forward = clamp(kf + joy.f, -1, 1);
  controls.strafe = clamp(ks + joy.s, -1, 1);
  controls.sprintKey = keys.has('ShiftLeft') || keys.has('ShiftRight');
}

// Overlay kontrol: joystick kiri, tombol LARI dan LOMPAT kanan, geser layar untuk memutar kamera.
export default function Controls({ onBack }: { onBack: () => void }) {
  const knob = useRef<HTMLDivElement>(null);
  const keys = useRef(new Set<string>());
  const joy = useRef({ f: 0, s: 0 });
  const joyPointer = useRef<number | null>(null);
  const joyCenter = useRef({ x: 0, y: 0 });
  const lookPointer = useRef<number | null>(null);
  const lookLast = useRef({ x: 0, y: 0 });
  const game = useGame();

  useEffect(() => {
    resetGame();
  }, []);

  // Keyboard di PC.
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      if (e.code === 'Space' && !e.repeat) controls.jumpQueued = true;
      if (e.code === 'KeyF') controls.shootHeld = true;
      keys.current.add(e.code);
      applyAxes(keys.current, joy.current);
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyF') controls.shootHeld = false;
      keys.current.delete(e.code);
      applyAxes(keys.current, joy.current);
    };
    const onBlur = () => {
      keys.current.clear();
      joy.current = { f: 0, s: 0 };
      applyAxes(keys.current, joy.current);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
      resetControls();
    };
  }, []);

  const moveJoy = (x: number, y: number) => {
    const dx = x - joyCenter.current.x;
    const dy = y - joyCenter.current.y;
    const s = clamp(dx / JOY_RADIUS, -1, 1);
    const f = clamp(-dy / JOY_RADIUS, -1, 1);
    joy.current = { f, s };
    applyAxes(keys.current, joy.current);
    if (knob.current) {
      const k = JOY_RADIUS * 0.7;
      knob.current.style.transform = `translate(${s * k}px, ${-f * k}px)`;
    }
  };

  const onJoyDown = (e: ReactPointerEvent<HTMLElement>) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    joyCenter.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    joyPointer.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveJoy(e.clientX, e.clientY);
  };

  const onJoyMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerId === joyPointer.current) moveJoy(e.clientX, e.clientY);
  };

  const onJoyUp = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerId !== joyPointer.current) return;
    joyPointer.current = null;
    joy.current = { f: 0, s: 0 };
    applyAxes(keys.current, joy.current);
    if (knob.current) knob.current.style.transform = '';
  };

  // Geser di area kosong untuk memutar kamera.
  const onLookDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (lookPointer.current !== null) return;
    lookPointer.current = e.pointerId;
    lookLast.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onLookMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerId !== lookPointer.current) return;
    const dx = e.clientX - lookLast.current.x;
    const dy = e.clientY - lookLast.current.y;
    lookLast.current = { x: e.clientX, y: e.clientY };
    controls.yaw -= dx * 0.008;
    controls.pitch = clamp(controls.pitch - dy * 0.005, 0.1, 1.1);
  };

  const onLookUp = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerId === lookPointer.current) lookPointer.current = null;
  };

  return (
    <div
      className="ctrl-root"
      onPointerDown={onLookDown}
      onPointerMove={onLookMove}
      onPointerUp={onLookUp}
      onPointerCancel={onLookUp}
    >
      <div className="ctrl-top">
        <button className="btn ctrl-back" onPointerDown={stop} onClick={onBack}>
          KEMBALI
        </button>
        <span className="hud-note">Tahap 8: musuh aktif. Tahan TEMBAK (atau F).</span>
      </div>

      <div
        className="ctrl-joy"
        onPointerDown={onJoyDown}
        onPointerMove={onJoyMove}
        onPointerUp={onJoyUp}
        onPointerCancel={onJoyUp}
      >
        <div className="ctrl-knob" ref={knob} />
      </div>

      <div className="hp-wrap">
        <div className="hp-bar">
          <div className="hp-fill" style={{ width: `${game.playerHp}%` }} />
        </div>
        <span className="hud-note">NPC tersisa: {game.npcHp.filter((h) => h > 0).length}/4</span>
        <button className="btn diff-btn" onPointerDown={stop} onClick={cycleDifficulty}>
          KESULITAN: {game.difficulty.toUpperCase()}
        </button>
      </div>

      <div className="ctrl-actions">
        <button
          className="ctrl-btn shoot"
          onPointerDown={(e) => {
            stop(e);
            controls.shootHeld = true;
          }}
          onPointerUp={(e) => {
            stop(e);
            controls.shootHeld = false;
          }}
          onPointerCancel={() => {
            controls.shootHeld = false;
          }}
        >
          TEMBAK
        </button>
        <button
          className="ctrl-btn sprint"
          onPointerDown={(e) => {
            stop(e);
            controls.sprintBtn = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            stop(e);
            controls.sprintBtn = false;
          }}
          onPointerCancel={() => {
            controls.sprintBtn = false;
          }}
        >
          LARI
        </button>
        <button
          className="ctrl-btn jump"
          onPointerDown={(e) => {
            stop(e);
            controls.jumpQueued = true;
          }}
        >
          LOMPAT
        </button>
      </div>
    </div>
  );
}
