import { useReducer } from 'react';
import { SavedLocations } from './components/SavedLocations/SavedLocations';
import { WeatherSearch } from './components/WeatherSearch/WeatherSearch';
import { savedLocationsReducer } from './state/savedLocations';

export function App() {
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, []);

  return (
    <main className="main">
      <div className="container">
        <h1 className="main-title">Weather Dashboard</h1>
        <WeatherSearch dispatch={dispatch} />
        <SavedLocations locations={savedLocations} dispatch={dispatch} />
      </div>
    </main>
  );
}
