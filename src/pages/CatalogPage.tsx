import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchCharactersPage, type Character, type CharactersResponse } from '../api/characters.ts';

function parsePage(raw: string | null): number {
  const parsed = raw ? Math.trunc(Number(raw)) : 1;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

interface LoadState {
  key: string;
  data: CharactersResponse | null;
  error: string | null;
}

function CharacterList({ characters }: { characters: Character[] }) {
  return (
    <ul>
      {characters.map((character) => (
        <li key={character.id}>
          <img src={character.image} alt={character.name} width={80} height={80} />
          <span>{character.name}</span>
        </li>
      ))}
    </ul>
  );
}

interface PaginationProps {
  page: number;
  pages: number;
  onPageChange: (page: number) => void;
}

function Pagination({ page, pages, onPageChange }: PaginationProps) {
  return (
    <div>
      <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {pages}
      </span>
      <button type="button" disabled={page >= pages} onClick={() => onPageChange(page + 1)}>
        Next
      </button>
    </div>
  );
}

function useCharactersPage(page: number, search: string) {
  const queryKey = `${page}:${search}`;
  const [load, setLoad] = useState<LoadState>({ key: '', data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();

    fetchCharactersPage(page, search, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setLoad({ key: queryKey, data, error: null });
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setLoad({
            key: queryKey,
            data: null,
            error: err instanceof Error ? err.message : 'Failed to load characters',
          });
        }
      });

    return () => controller.abort();
  }, [page, search, queryKey]);

  const isCurrent = load.key === queryKey;
  return {
    data: isCurrent ? load.data : null,
    error: isCurrent ? load.error : null,
    loading: !isCurrent,
  };
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parsePage(searchParams.get('page'));
  const search = searchParams.get('search') ?? '';
  const { data, error, loading } = useCharactersPage(page, search);

  // The page must always be visible in the URL, even when it is 1.
  useEffect(() => {
    if (searchParams.get('page') !== String(page)) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('page', String(page));
          return next;
        },
        { replace: true },
      );
    }
  }, [searchParams, page, setSearchParams]);

  function goToPage(nextPage: number) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(nextPage));
      return next;
    });
  }

  const pages = data?.info.pages ?? 0;

  return (
    <section>
      <h1>Character Catalog</h1>
      {loading && <output>Loading characters…</output>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && data && data.results.length === 0 && <p>No characters found.</p>}
      {data && data.results.length > 0 && <CharacterList characters={data.results} />}
      {pages > 0 && <Pagination page={page} pages={pages} onPageChange={goToPage} />}
    </section>
  );
}
