import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { App } from './App';

const sampleResponse = {
  info: { count: 2, pages: 2, next: 'https://example.test/?page=2', prev: null },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      image: 'https://example.test/rick.png',
    },
    {
      id: 2,
      name: 'Morty Smith',
      status: 'Alive',
      species: 'Human',
      image: 'https://example.test/morty.png',
    },
  ],
};

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>;
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

function jsonResponse(body: unknown, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
}

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const detailMatch = /\/character\/(\d+)$/u.exec(String(input));
      if (detailMatch) {
        const id = Number(detailMatch[1]);
        const character = sampleResponse.results.find((item) => item.id === id);
        return character
          ? jsonResponse(character)
          : jsonResponse({ error: 'Character not found' }, 404);
      }
      return jsonResponse(sampleResponse);
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App routing', () => {
  it('renders the catalog with characters from the API at /', async () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText(/page 1 of 2/iu)).toBeInTheDocument();
  });

  it('updates the page in the URL when clicking Next', async () => {
    renderAt('/');
    await screen.findByText('Rick Sanchez');

    fireEvent.click(screen.getByRole('button', { name: /next/iu }));

    expect(await screen.findByText(/page 2 of 2/iu)).toBeInTheDocument();
  });

  it('normalizes a missing page param to ?page=1 in the URL', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
        <LocationProbe />
      </MemoryRouter>,
    );

    await screen.findByText('Rick Sanchez');
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=1');
  });

  it('renders the About page at /about', () => {
    renderAt('/about');
    expect(screen.getByRole('heading', { name: /about/iu })).toBeInTheDocument();
  });

  it('renders the 404 page for an unknown route', () => {
    renderAt('/no-such-page');
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to the catalog/iu })).toHaveAttribute(
      'href',
      '/',
    );
  });
});

describe('Deployment subpath', () => {
  it('renders the catalog under a deployed subpath basename', async () => {
    render(
      <MemoryRouter basename="/rss-react/routing" initialEntries={['/rss-react/routing/']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /404/iu })).not.toBeInTheDocument();
  });
});

describe('Catalog search and detail', () => {
  it('debounces search into the URL and resets the page to 1', async () => {
    render(
      <MemoryRouter initialEntries={['/?page=2']}>
        <App />
        <LocationProbe />
      </MemoryRouter>,
    );
    await screen.findByText('Rick Sanchez');

    fireEvent.change(screen.getByLabelText(/search characters/iu), {
      target: { value: 'rick' },
    });

    expect(await screen.findByText('/?page=1&search=rick')).toBeInTheDocument();
  });

  it('opens a detail beside the list via Link and closes it back to the list URL', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
        <LocationProbe />
      </MemoryRouter>,
    );
    await screen.findByText('Rick Sanchez');

    fireEvent.click(screen.getByRole('link', { name: /rick sanchez/iu }));

    expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(await screen.findByText('/characters/1?page=1')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /rick sanchez/iu })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /^close$/iu }));

    expect(await screen.findByText('/?page=1')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Rick Sanchez' })).not.toBeInTheDocument();
  });

  it('shows "not found" inside the detail panel for an unknown id, keeping the list', async () => {
    renderAt('/characters/999');

    expect(await screen.findByText(/character not found/iu)).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /rick sanchez/iu })).toBeInTheDocument();
  });
});
