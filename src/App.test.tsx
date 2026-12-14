import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { server } from './test/server';

async function searchFor(city: string) {
  const user = userEvent.setup();
  await user.type(screen.getByRole('textbox', { name: 'City' }), city);
  await user.click(screen.getByRole('button', { name: 'Search' }));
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
