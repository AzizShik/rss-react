import { useCallback, useEffect, useState } from 'react';
import { Link, Outlet, useSearchParams } from 'react-router';
import { fetchCharactersPage, type Character, type CharactersResponse } from '../api/characters.ts';

function parsePage(raw: string | null): number {
  const parsed = raw ? Math.trunc(Number(raw)) : 1;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

interface SearchControlProps {
  value: string;
  onSearchChange: (value: string) => void;
}

function SearchControl({ value, onSearchChange }: SearchControlProps) {
  const [state, setState] = useState({ syncedFor: value, draft: value });
  const draft = state.syncedFor === value ? state.draft : value;

  useEffect(() => {
    if (draft === value) {
      return;
    }
    const timer = setTimeout(() => onSearchChange(draft), 300);
    return () => clearTimeout(timer);
  }, [draft, value, onSearchChange]);

  return (
    <div className="search-control">
      <label htmlFor="character-search">Search characters</label>
      <input
        id="character-search"
        type="search"
        value={draft}
        placeholder="Search by name"
        onChange={(event) => setState({ syncedFor: value, draft: event.target.value })}
      />
    </div>
  );
}

interface CharacterListProps {
  characters: Character[];
  queryString: string;
}

function CharacterList({ characters, queryString }: CharacterListProps) {
  const search = queryString ? `?${queryString}` : '';
  return (
    <ul className="character-grid">
      {characters.map((character) => (
        <li key={character.id} className="character-card">
          <Link to={{ pathname: `/characters/${character.id}`, search }}>
            <img src={character.image} alt={character.name} width={80} height={80} />
            <span className="character-name">{character.name}</span>
          </Link>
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
    <div className="pagination">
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

interface LoadState {
  key: string;
  data: CharactersResponse | null;
  error: string | null;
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

function useNormalizePageParam(
  rawPage: string | null,
  page: number,
  setSearchParams: ReturnType<typeof useSearchParams>[1],
) {
  useEffect(() => {
    if (rawPage !== String(page)) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('page', String(page));
          return next;
        },
        { replace: true },
      );
    }
  }, [rawPage, page, setSearchParams]);
}

interface CatalogStatusProps {
  loading: boolean;
  error: string | null;
  data: CharactersResponse | null;
  page: number;
  queryString: string;
  onPageChange: (page: number) => void;
}

function CatalogStatus({
  loading,
  error,
  data,
  page,
  queryString,
  onPageChange,
}: CatalogStatusProps) {
  const pages = data?.info.pages ?? 0;
  return (
    <div className="catalog-main">
      {loading && <output className="status-message">Loading characters…</output>}
      {error && (
        <p role="alert" className="status-message error-message">
          {error}
        </p>
      )}
      {!loading && !error && data && data.results.length === 0 && (
        <p className="status-message">No characters found.</p>
      )}
      {data && data.results.length > 0 && (
        <CharacterList characters={data.results} queryString={queryString} />
      )}
      {pages > 0 && <Pagination page={page} pages={pages} onPageChange={onPageChange} />}
    </div>
  );
}

function useCatalogActions(setSearchParams: ReturnType<typeof useSearchParams>[1]) {
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (value.trim()) {
          next.set('search', value);
        } else {
          next.delete('search');
        }
        next.set('page', '1');
        return next;
      });
    },
    [setSearchParams],
  );

  const goToPage = useCallback(
    (nextPage: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set('page', String(nextPage));
        return next;
      });
    },
    [setSearchParams],
  );

  return { handleSearchChange, goToPage };
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parsePage(searchParams.get('page'));
  const search = searchParams.get('search') ?? '';
  const { data, error, loading } = useCharactersPage(page, search);
  const { handleSearchChange, goToPage } = useCatalogActions(setSearchParams);
  useNormalizePageParam(searchParams.get('page'), page, setSearchParams);

  return (
    <section className="catalog">
      <h1>Character Catalog</h1>
      <SearchControl value={search} onSearchChange={handleSearchChange} />
      <div className="catalog-layout">
        <CatalogStatus
          loading={loading}
          error={error}
          data={data}
          page={page}
          queryString={searchParams.toString()}
          onPageChange={goToPage}
        />
        <Outlet />
      </div>
    </section>
  );
}
