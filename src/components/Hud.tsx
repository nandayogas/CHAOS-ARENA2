import { useEffect, useRef } from 'react';
import { Howl } from 'howler';
import { asset } from '../config/assets';
import { tickTimer, useGame } from '../game/state';

const COUNTDOWN_SFX = new Howl({ src: [asset('audio_sfx/sfx_countdown.wav')], volume: 0.7 });

// HUD seperti referensi: logo, timer, Players Left, bidikan, dan HP di bawah.
export default function Hud() {
  const game = useGame();
  const warned = useRef(false);

  useEffect(() => {
    warned.current = false;
    const id = window.setInterval(() => tickTimer(0.25), 250);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!warned.current && game.timeLeft <= 10 && game.timeLeft > 0) {
      warned.current = true;
      COUNTDOWN_SFX.play();
    }
  }, [game.timeLeft]);

  const secs = Math.ceil(game.timeLeft);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const alive = (game.playerHp > 0 ? 1 : 0) + game.npcHp.filter((h) => h > 0).length;
  const total = 1 + game.npcHp.length;

  return (
    <div className="hud">
      <div className="hud-logo">
        <img src={asset('ui_icons/icon_crown.svg')} alt="" />
        <div className="hud-title">
          <span>CHAOS</span>
          <span>ARENA</span>
        </div>
      </div>

      <div className="hud-timer">
        <img src={asset('ui_icons/icon_timer.svg')} alt="" />
        <span>
          {mm}:{ss}
        </span>
      </div>

      <div className="hud-left">
        <span>Players Left</span>
        <strong>
          {alive} / {total}
        </strong>
      </div>

      <img className="hud-crosshair" src={asset('textures_splatter/crosshair.png')} alt="" />

      <div className="hud-hp">
        <span>❤</span>
        <div className="hp-bar">
          <div className="hp-fill" style={{ width: `${game.playerHp}%` }} />
        </div>
        <span>{game.playerHp}</span>
      </div>
    </div>
  );
}
