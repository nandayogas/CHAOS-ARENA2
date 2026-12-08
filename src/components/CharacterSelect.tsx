import { useState } from 'react';
import CharacterPreview from './CharacterPreview';
import {
  PLAYABLE_CHARACTERS,
  NICKNAME_MAX,
} from '../config/characters';

export interface Selection {
  characterId: string;
  nickname: string;
}

interface Props {
  initial: Selection;
  onBack: () => void;
  onConfirm: (selection: Selection) => void;
}

export default function CharacterSelect({ initial, onBack, onConfirm }: Props) {
  const startIndex = Math.max(
    0,
    PLAYABLE_CHARACTERS.findIndex((c) => c.id === initial.characterId),
  );
  const [index, setIndex] = useState(startIndex);
  const [nickname, setNickname] = useState(initial.nickname);
  const [error, setError] = useState('');

  const character = PLAYABLE_CHARACTERS[index];
  const count = PLAYABLE_CHARACTERS.length;

  const move = (step: number) => setIndex((i) => (i + step + count) % count);

  const confirm = () => {
    const name = nickname.trim();
    if (name.length === 0) {
      setError('Nickname tidak boleh kosong.');
      return;
    }
    onConfirm({ characterId: character.id, nickname: name });
  };

  return (
    <div className="select-screen">
      <header className="select-header">
        <h2>PILIH KARAKTER</h2>
        <p className="select-count">
          {index + 1} / {count}
        </p>
      </header>

      <div className="preview-row">
        <button className="arrow" onClick={() => move(-1)} aria-label="Karakter sebelumnya">
          ‹
        </button>
        <div className="preview-box">
          <CharacterPreview file={character.file} scale={character.scale} />
        </div>
        <button className="arrow" onClick={() => move(1)} aria-label="Karakter berikutnya">
          ›
        </button>
      </div>

      <p className="char-name">{character.name}</p>

      <div className="nick-box">
        <label htmlFor="nickname">Nickname</label>
        <input
          id="nickname"
          type="text"
          value={nickname}
          maxLength={NICKNAME_MAX}
          placeholder="Masukkan nama"
          onChange={(e) => {
            setNickname(e.target.value);
            if (error) setError('');
          }}
        />
        <span className="nick-count">
          {nickname.length}/{NICKNAME_MAX}
        </span>
        {error && <p className="error">{error}</p>}
      </div>

      <div className="select-actions">
        <button className="btn" onClick={onBack}>KEMBALI</button>
        <button className="btn btn-play" onClick={confirm}>MULAI</button>
      </div>
    </div>
  );
}
