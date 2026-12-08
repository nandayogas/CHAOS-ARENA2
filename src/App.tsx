import { useState } from 'react';
import MenuScene from './components/MenuScene';
import MainMenu from './components/MainMenu';
import CharacterSelect, { type Selection } from './components/CharacterSelect';
import { DEFAULT_CHARACTER_ID, PLAYABLE_CHARACTERS } from './config/characters';

// Tahap 4: menu -> character selection -> placeholder gameplay (Tahap 5).
type Screen = 'menu' | 'select' | 'play-placeholder';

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
            setScreen('play-placeholder');
          }}
        />
      </div>
    );
  }

  if (screen === 'play-placeholder') {
    const character = PLAYABLE_CHARACTERS.find((c) => c.id === selection.characterId);
    return (
      <main className="placeholder">
        <h1>CHAOS ARENA</h1>
        <p>
          {selection.nickname} memilih {character?.name ?? 'karakter'}.
        </p>
        <p>Arena dan pertandingan dibuat di Tahap 5.</p>
        <button className="btn" onClick={() => setScreen('select')}>GANTI KARAKTER</button>
        <button className="btn" onClick={() => setScreen('menu')}>MAIN MENU</button>
      </main>
    );
  }

  return (
    <div className="app">
      <div className="scene"><MenuScene /></div>
      <MainMenu onPlay={() => setScreen('select')} />
    </div>
  );
}
