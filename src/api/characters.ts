export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  image: string;
}

export interface CharactersResponse {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
}

const EMPTY_PAGE: CharactersResponse = {
  info: { count: 0, pages: 0, next: null, prev: null },
  results: [],
};

export async function fetchCharactersPage(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) {
    params.set('name', search);
  }

  const response = await fetch(`https://rickandmortyapi.com/api/character/?${params.toString()}`, {
    signal,
  });

  // The API answers 404 when a search matches nothing — treat it as an empty page.
  if (response.status === 404) {
    return EMPTY_PAGE;
  }
  if (!response.ok) {
    throw new Error(`Failed to load characters: ${response.status}`);
  }

  return (await response.json()) as CharactersResponse;
}

export async function fetchCharacterById(
  id: number,
  signal?: AbortSignal,
): Promise<Character | null> {
  const response = await fetch(`https://rickandmortyapi.com/api/character/${id}`, { signal });

  // Unknown ids answer 404 — the detail panel shows "not found" instead of an error.
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Failed to load character: ${response.status}`);
  }

  return (await response.json()) as Character;
}
