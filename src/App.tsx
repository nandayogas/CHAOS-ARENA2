import { useState } from 'react';
import MenuScene from './components/MenuScene';
import MainMenu from './components/MainMenu';

// Tahap 3: main menu. Layar PLAY (character selection) dibuat di Tahap 4.
type Screen = 'menu' | 'play-placeholder';

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');

  if (screen === 'play-placeholder') {
    return (
      <main className="placeholder">
        <h1>CHAOS ARENA</h1>
        <p>Character selection menyusul di Tahap 4.</p>
        <button className="btn" onClick={() => setScreen('menu')}>KEMBALI</button>
      </main>
    );
  }

  return (
    <div className="app">
      <div className="scene"><MenuScene /></div>
      <MainMenu onPlay={() => setScreen('play-placeholder')} />
    </div>
  );
}
