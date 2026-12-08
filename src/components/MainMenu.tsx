import { useState } from 'react';
import { asset } from '../config/assets';

type Panel = 'settings' | 'howto' | null;

export default function MainMenu({ onPlay }: { onPlay: () => void }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [volume, setVolume] = useState(80);

  return (
    <div className="menu-overlay">
      <header className="logo">
        <img src={asset('ui_icons/icon_crown.svg')} alt="" className="logo-crown" />
        <div className="logo-text">
          <span className="logo-chaos">CHAOS</span>
          <span className="logo-arena">ARENA</span>
        </div>
      </header>

      <nav className="menu-buttons">
        <button className="btn btn-play" onClick={onPlay}>PLAY</button>
        <button className="btn" onClick={() => setPanel('settings')}>SETTINGS</button>
        <button className="btn" onClick={() => setPanel('howto')}>HOW TO PLAY</button>
      </nav>

      {panel && (
        <div className="modal-backdrop" onClick={() => setPanel(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {panel === 'settings' && (
              <>
                <h2>SETTINGS</h2>
                <label className="setting">
                  Volume: {volume}%
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                  />
                </label>
                <p className="hint">Pengaturan audio akan dihubungkan di Tahap 9.</p>
              </>
            )}
            {panel === 'howto' && (
              <>
                <h2>HOW TO PLAY</h2>
                <ul className="howto">
                  <li>Kalahkan 4 NPC dan jadilah pemain terakhir yang bertahan.</li>
                  <li>PC: WASD gerak, mouse kamera, klik kiri tembak, Space lompat, Shift sprint.</li>
                  <li>Android: joystick kiri gerak, geser kanan kamera, tombol tembak, lompat, sprint.</li>
                  <li>Pertandingan berlangsung 3 menit. Jika waktu habis, health tersisa menentukan pemenang.</li>
                </ul>
              </>
            )}
            <button className="btn" onClick={() => setPanel(null)}>TUTUP</button>
          </div>
        </div>
      )}
    </div>
  );
}
