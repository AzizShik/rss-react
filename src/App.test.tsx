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

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify(sampleResponse), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    ),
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
