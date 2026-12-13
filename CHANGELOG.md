# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — Plan and state-tool decision for the saved-locations collection

- **Did:** Sketched the component plan (SearchBar, UnitsToggle, WeatherCard, SavedLocations, App, ErrorBoundary) and assigned state ownership: input value in SearchBar, units chosen at search time, current weather + loading/error and the saved-locations collection in App.
- **Options considered:** `useState` with immutable updates vs `useReducer` for the saved-locations collection + per-item fetch lifecycle. Criteria: how add/remove/refetch stay consistent as the collection changes, how each item's `idle → loading → success/error` lifecycle is expressed, and how to unit-test the update logic in isolation. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** `useReducer` — each item's lifecycle and the collection operations are unified transition rules that live in one place in the reducer, and the reducer can be tested without rendering.
- **Concepts explained:** lifting shared state to the closest common parent.
- **TODO:** Model the data types (`Units`, `Status`, `SavedLocation`); implement Feature 2 (layout, controlled search input, units selector).
