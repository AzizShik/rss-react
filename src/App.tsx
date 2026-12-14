import { useEffect, useState } from 'react';
import { SearchBar } from './components/SearchBar/SearchBar';
import { fetchWeather, type WeatherResult } from './api/openMeteo';
import type { Status, Units } from './types';
import { WeatherCard } from './components/WeatherCard/WeatherCard';

interface SearchQuery {
  city: string;
  units: Units;
}

export function App() {
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  function handleSearch(city: string, units: Units) {
    setStatus('loading');
    setError(null);
    setQuery({ city, units });
  }

  useEffect(() => {
    if (!query) {
      return;
    }

    const controller = new AbortController();

    fetchWeather(query.city, query.units, { signal: controller.signal })
      .then((result) => {
        setStatus('success');
        setWeather(result);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Unexpected error');
      });

    return () => controller.abort();
  }, [query]);

  return (
    <main className="main">
      <div className="container">
        <h1 className="main-title">Weather Dashboard</h1>
        <SearchBar onSearch={handleSearch} />
        {status === 'loading' && <p className="status">Loading…</p>}
        {status === 'error' && <p className="status status--error">{error}</p>}
        {status === 'success' && weather && query && (
          <WeatherCard weather={weather} units={query.units} />
        )}
      </div>
    </main>
  );
}
