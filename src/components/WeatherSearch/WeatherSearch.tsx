import { useEffect, useState, type Dispatch } from 'react';
import { fetchWeather, type WeatherResult } from '../../api/openMeteo';
import { createAddAction, type SavedLocationsAction } from '../../state/savedLocations';
import type { Status, Units } from '../../types';
import { isAbortError, toErrorMessage } from '../../utils/errors';
import { SearchBar } from '../SearchBar/SearchBar';
import { WeatherCard } from '../WeatherCard/WeatherCard';

interface SearchQuery {
  city: string;
  units: Units;
}

interface WeatherSearchProps {
  dispatch: Dispatch<SavedLocationsAction>;
}

export function WeatherSearch({ dispatch }: WeatherSearchProps) {
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  function handleSearch(city: string, units: Units) {
    setStatus('loading');
    setError(null);
    setQuery({ city, units });
  }

  function handleSave() {
    if (weather && query) {
      dispatch(createAddAction(weather, query.units));
    }
  }

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    fetchWeather(query.city, query.units, { signal: controller.signal })
      .then((result) => {
        setStatus('success');
        setWeather(result);
      })
      .catch((err: unknown) => {
        if (isAbortError(err)) return;
        setStatus('error');
        setError(toErrorMessage(err));
      });
    return () => controller.abort();
  }, [query]);

  return (
    <>
      <SearchBar onSearch={handleSearch} />
      {status === 'loading' && <p className="status">Loading…</p>}
      {status === 'error' && <p className="status status--error">{error}</p>}
      {status === 'success' && weather && query && (
        <WeatherCard weather={weather} units={query.units} onSave={handleSave} />
      )}
    </>
  );
}
