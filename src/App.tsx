import { SearchBar } from './components/SearchBar/SearchBar';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
export function App() {
  return (
    <main className="main">
      <div className="container">
        <h1 className="main-title">Weather Dashboard — start here</h1>

        <SearchBar onSearch={(city, units) => console.log('search:', city, units)} />
      </div>
    </main>
  );
}
