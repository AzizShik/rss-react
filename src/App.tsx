import { useCallback } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { ErrorTrigger } from './components/ErrorTrigger/ErrorTrigger';
import { SavedLocations } from './components/SavedLocations/SavedLocations';
import { WeatherSearch } from './components/WeatherSearch/WeatherSearch';
import { useLocalStorage } from './hooks/useLocalStorage';
import { savedLocationsReducer, type SavedLocationsAction } from './state/savedLocations';
import type { SavedLocation } from './types';

export function App() {
  const [savedLocations, setSavedLocations] = useLocalStorage<SavedLocation[]>(
    'savedLocations',
    [],
  );

  const dispatch = useCallback(
    (action: SavedLocationsAction) => {
      setSavedLocations((previous) => savedLocationsReducer(previous, action));
    },
    [setSavedLocations],
  );

  return (
    <main className="main">
      <div className="container">
        <h1 className="main-title">Weather Dashboard</h1>
        <ErrorBoundary>
          <WeatherSearch dispatch={dispatch} />
          <SavedLocations locations={savedLocations} dispatch={dispatch} />
          <ErrorTrigger />
        </ErrorBoundary>
      </div>
    </main>
  );
}
