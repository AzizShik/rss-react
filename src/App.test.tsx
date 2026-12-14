import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { server } from './test/server';
import type { SavedLocation } from './types';

async function searchFor(city: string) {
  const user = userEvent.setup();
  await user.type(screen.getByRole('textbox', { name: 'City' }), city);
  await user.click(screen.getByRole('button', { name: 'Search' }));
}

async function saveCity(city: string) {
  const user = userEvent.setup();
  await user.type(screen.getByRole('textbox', { name: 'City' }), city);
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await screen.findByRole('heading', { name: city });
  await user.click(screen.getByRole('button', { name: 'Save' }));
  return user;
}

function mockSlowGeocoding() {
  return http.get('https://geocoding-api.open-meteo.com/v1/search', async () => {
    await delay(100);
    return HttpResponse.json({
      results: [{ name: 'London', latitude: 51.5, longitude: -0.12 }],
    });
  });
}

function mockSlowLondonFastParis() {
  return http.get('https://geocoding-api.open-meteo.com/v1/search', async ({ request }) => {
    const name = new URL(request.url).searchParams.get('name');

    if (name === 'London') {
      await delay(500);
      return HttpResponse.json({
        results: [{ name: 'London', latitude: 51.5, longitude: -0.12 }],
      });
    }

    return HttpResponse.json({
      results: [{ name: 'Paris', latitude: 48.85, longitude: 2.35 }],
    });
  });
}

describe('App', () => {
  it('renders the search bar', () => {
    render(<App />);
    expect(screen.getByRole('textbox', { name: 'City' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Units' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
  });

  it('shows loading while fetching and the weather card on success', async () => {
    server.use(mockSlowGeocoding());
    render(<App />);
    await searchFor('London');

    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText(/12\.7\s*°C/iu)).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
  });

  it('shows a human-readable error when the city is not found', async () => {
    render(<App />);
    await searchFor('Londnno');

    expect(await screen.findByText('City not found')).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Londnno' })).not.toBeInTheDocument();
  });
});

describe('App: request race', () => {
  it('ignores a stale response when a new search starts', async () => {
    server.use(mockSlowLondonFastParis());
    render(<App />);
    const user = userEvent.setup();

    await user.type(screen.getByRole('textbox', { name: 'City' }), 'London');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.type(screen.getByRole('textbox', { name: 'City' }), 'Paris');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('heading', { name: 'Paris' })).toBeInTheDocument();

    await delay(600);

    expect(screen.getByRole('heading', { name: 'Paris' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'London' })).not.toBeInTheDocument();
  });
});

describe('App: error boundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('catches an error from the trigger and recovers via Try again', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Trigger error' }));

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('textbox', { name: 'City' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trigger error' })).toBeInTheDocument();
  });
});

describe('App: saved locations list', () => {
  it('saves the current result, persists it and restores it after remount', async () => {
    const { unmount } = render(<App />);
    await saveCity('London');

    const list = screen.getByRole('list');
    expect(within(list).getByText('London')).toBeInTheDocument();
    expect(within(list).getByText('12.7°C · Overcast')).toBeInTheDocument();

    const stored = JSON.parse(localStorage.getItem('savedLocations') ?? '[]') as SavedLocation[];
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ name: 'London', units: 'metric', status: 'idle' });

    unmount();
    render(<App />);

    expect(within(screen.getByRole('list')).getByText('London')).toBeInTheDocument();
  });

  it('removes a saved location and updates localStorage', async () => {
    render(<App />);
    const user = await saveCity('London');

    await user.click(screen.getByRole('button', { name: 'Remove London' }));

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('savedLocations') ?? 'null')).toEqual([]);
  });
});

describe('App: saved locations refetch', () => {
  it('shows loading while refetching and the fresh result when done', async () => {
    render(<App />);
    const user = await saveCity('London');

    server.use(
      http.get('https://api.open-meteo.com/v1/forecast', async () => {
        await delay(100);
        return HttpResponse.json({
          current_weather: { temperature: 20, windspeed: 5, weathercode: 0 },
        });
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Refetch London' }));

    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refetch London' })).toBeDisabled();

    expect(await screen.findByText('20°C · Clear sky')).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
  });

  it('shows the error on a failed refetch and keeps the cached weather', async () => {
    render(<App />);
    const user = await saveCity('London');

    server.use(
      http.get('https://geocoding-api.open-meteo.com/v1/search', () =>
        HttpResponse.json({ results_count: 0 }),
      ),
    );

    await user.click(screen.getByRole('button', { name: 'Refetch London' }));

    expect(await screen.findByText('City not found')).toBeInTheDocument();
    expect(screen.getByText('12.7°C · Overcast')).toBeInTheDocument();
  });
});
