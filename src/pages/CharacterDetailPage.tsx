import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { fetchCharacterById, type Character } from '../api/characters.ts';

function parseCharacterId(raw: string | undefined): number | null {
  if (!raw) {
    return null;
  }
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

interface LoadState {
  key: string;
  character: Character | null;
  error: string | null;
}

function useCharacter(id: number | null) {
  const queryKey = String(id);
  const [load, setLoad] = useState<LoadState>({ key: '', character: null, error: null });

  useEffect(() => {
    if (id === null) {
      return;
    }
    const controller = new AbortController();

    fetchCharacterById(id, controller.signal)
      .then((character) => {
        if (!controller.signal.aborted) {
          setLoad({ key: queryKey, character, error: null });
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setLoad({
            key: queryKey,
            character: null,
            error: err instanceof Error ? err.message : 'Failed to load character',
          });
        }
      });

    return () => controller.abort();
  }, [id, queryKey]);

  const isCurrent = id !== null && load.key === queryKey;
  return {
    character: isCurrent ? load.character : null,
    error: isCurrent ? load.error : null,
    loading: id !== null && !isCurrent,
  };
}

export function CharacterDetailPage() {
  const params = useParams<{ id: string }>();
  const location = useLocation();
  const id = parseCharacterId(params.id);
  const { character, error, loading } = useCharacter(id);

  return (
    <aside aria-label="Character details" className="detail-panel">
      <Link to={`/${location.search}`} className="detail-close">
        Close
      </Link>
      {loading && <output className="status-message">Loading character…</output>}
      {error && (
        <p role="alert" className="status-message error-message">
          {error}
        </p>
      )}
      {!loading && !error && character === null && (
        <p className="status-message">Character not found.</p>
      )}
      {character && (
        <article>
          <h2>{character.name}</h2>
          <img src={character.image} alt={character.name} width={120} height={120} />
          <p>Status: {character.status}</p>
          <p>Species: {character.species}</p>
        </article>
      )}
    </aside>
  );
}
