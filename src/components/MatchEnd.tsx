import { asset } from '../config/assets';
import { MATCH_TIME, NPC_COUNT, useGame } from '../game/state';

interface Props {
  onRestart: () => void;
  onMenu: () => void;
}

// Layar hasil pertandingan. Muncul saat phase bukan 'playing'.
export default function MatchEnd({ onRestart, onMenu }: Props) {
  const game = useGame();
  if (game.phase === 'playing') return null;

  const won = game.phase === 'victory';
  const eliminated = game.npcHp.filter((h) => h <= 0).length;
  const secsUsed = MATCH_TIME - Math.max(0, Math.ceil(game.timeLeft));
  const mm = String(Math.floor(secsUsed / 60)).padStart(2, '0');
  const ss = String(secsUsed % 60).padStart(2, '0');

  return (
    <div className="match-end" role="dialog" aria-label={won ? 'Menang' : 'Kalah'}>
      <div className={`match-card ${won ? 'is-victory' : 'is-defeat'}`}>
        <img src={asset('ui_icons/icon_crown.svg')} alt="" className="match-icon" />
        <h2 className="match-title">{won ? 'VICTORY' : 'DEFEAT'}</h2>
        <p className="match-reason">{game.endReason}</p>

        <ul className="match-stats">
          <li>
            <span>Tersingkir</span>
            <strong>
              {eliminated} / {NPC_COUNT}
            </strong>
          </li>
          <li>
            <span>HP tersisa</span>
            <strong>{game.playerHp}</strong>
          </li>
          <li>
            <span>Waktu</span>
            <strong>
              {mm}:{ss}
            </strong>
          </li>
        </ul>

        <div className="match-actions">
          <button className="btn btn-play" onClick={onRestart}>
            PLAY AGAIN
          </button>
          <button className="btn" onClick={onMenu}>
            MENU UTAMA
          </button>
        </div>
      </div>
    </div>
  );
}
