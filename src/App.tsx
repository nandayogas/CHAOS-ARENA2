import { useState } from 'react';
import MenuScene from './components/MenuScene';
import MainMenu from './components/MainMenu';
import CharacterSelect, { type Selection } from './components/CharacterSelect';
import GameScene from './components/GameScene';
import { DEFAULT_CHARACTER_ID } from './config/characters';

// Alur: menu -> select -> arena (Tahap 5). Gerak dan tembak menyusul di Tahap 6-7.
type Screen = 'menu' | 'select' | 'arena';

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [selection, setSelection] = useState<Selection>({
    characterId: DEFAULT_CHARACTER_ID,
    nickname: 'Player',
  });

  if (screen === 'select') {
    return (
      <div className="app">
        <CharacterSelect
          initial={selection}
          onBack={() => setScreen('menu')}
          onConfirm={(sel) => {
            setSelection(sel);
            setScreen('arena');
          }}
        />
      </div>
    );
  }

  if (screen === 'arena') {
    return (
      <div className="app">
        <div className="scene">
          <GameScene characterId={selection.characterId} />
        </div>
        <div className="arena-hud">
          <button className="btn" onClick={() => setScreen('select')}>KEMBALI</button>
          <span className="hud-note">Tahap 5: arena. Gerak dan tembak belum aktif.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="scene"><MenuScene /></div>
      <MainMenu onPlay={() => setScreen('select')} />
    </div>
  );
}
