import { useState } from 'react';
import MenuScene from './components/MenuScene';
import MainMenu from './components/MainMenu';
import CharacterSelect, { type Selection } from './components/CharacterSelect';
import GameScene from './components/GameScene';
import Controls from './components/Controls';
import Hud from './components/Hud';
import MatchEnd from './components/MatchEnd';
import { DEFAULT_CHARACTER_ID } from './config/characters';
import { resetGame } from './game/state';

// Masuk arena: coba layar penuh dan kunci landscape. Dipanggil dari klik pengguna.
function enterLandscape(): void {
  try {
    void document.documentElement.requestFullscreen?.()?.catch(() => {});
  } catch {
    /* abaikan jika tidak didukung */
  }
  const orientation = screen.orientation as unknown as { lock?: (type: string) => Promise<void> } | undefined;
  try {
    void orientation?.lock?.('landscape')?.catch(() => {});
  } catch {
    /* abaikan jika tidak didukung */
  }
}

// Alur: menu -> select -> arena -> (VICTORY/DEFEAT) -> PLAY AGAIN atau menu.
// Tahap 10: `round` dinaikkan saat main ulang. Seluruh tampilan arena dipasang ulang
// (key), jadi NPC, pemain, timer, dan efek suara kembali ke kondisi awal.
type Screen = 'menu' | 'select' | 'arena';

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [round, setRound] = useState(0);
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
            enterLandscape();
            resetGame();
            setRound((r) => r + 1);
            setScreen('arena');
          }}
        />
      </div>
    );
  }

  if (screen === 'arena') {
    return (
      <div key={round} className="app arena-app">
        <div className="scene">
          <GameScene characterId={selection.characterId} />
        </div>
        <Controls onBack={() => setScreen('select')} />
        <Hud />
        <MatchEnd
          onRestart={() => {
            resetGame();
            setRound((r) => r + 1);
          }}
          onMenu={() => {
            resetGame();
            setScreen('menu');
          }}
        />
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
