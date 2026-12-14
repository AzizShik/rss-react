# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — Plan and state-tool decision for the saved-locations collection

- **Did:** Sketched the component plan (SearchBar, UnitsToggle, WeatherCard, SavedLocations, App, ErrorBoundary) and assigned state ownership: input value in SearchBar, units chosen at search time, current weather + loading/error and the saved-locations collection in App.
- **Options considered:** `useState` with immutable updates vs `useReducer` for the saved-locations collection + per-item fetch lifecycle. Criteria: how add/remove/refetch stay consistent as the collection changes, how each item's `idle → loading → success/error` lifecycle is expressed, and how to unit-test the update logic in isolation. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** `useReducer` — each item's lifecycle and the collection operations are unified transition rules that live in one place in the reducer, and the reducer can be tested without rendering.
- **Concepts explained:** lifting shared state to the closest common parent.
- **TODO:** Model the data types (`Units`, `Status`, `SavedLocation`); implement Feature 2 (layout, controlled search input, units selector).

## 2026-12-13 — Merge template updates from upstream

- **Did:** Pulled the latest template changes per the course moderator's instruction. Added an `upstream` remote for `rs-react-setup` and merged `upstream/functional-components` into the working branch (`--allow-unrelated-histories`). Resolved 14 add/add conflicts: template versions taken for 13 harness/config files (coaching-skills YAML frontmatter fixes, `vite.config.ts` coverage `include` fix); the student's `CHANGELOG.md` kept. Verified: harness check, tests, lint, build — all green. Pushed.
- **Options considered:** Workflow step, not a task decision point.
- **Decision & justification:** Merge instead of re-clone — preserves the student's commits and this log; template wins for its own files, the log stays the student's.
- **Concepts explained:** Unrelated histories in template-created repositories; the coverage fix means every `src/**` file now counts toward the ≥80% statements bar, so tests must be written alongside each feature, not at the end.
- **TODO:** Feature 2 — `SearchBar` with a controlled input and a metric/imperial selector.

## 2026-12-14 — Coverage thresholds decision

- **Did:** Removed the Vitest coverage thresholds block from `vite.config.ts` (`statements: 80`, `lines: 80`, `branches: 50`, `functions: 50`). The coverage measurement itself stays: `include: ['src/**/*.{js,jsx,ts,tsx}']` still counts every source file, so the CI coverage step no longer fails below a fixed bar but the report remains honest.
- **Options considered:** (A) remove the thresholds vs (B) keep them and test to ≥80% statements. Criteria: the updated task spec in `rolling-scopes-school/tasks` no longer lists coverage in Feature 8 or among the penalties, while the template's `docs/TASK.md` and `vite.config.ts` still carry the old bar; CI runs `pnpm coverage` on every push; hours remain before the deadline.
- **Decision & justification:** Removed — student's choice (Option A). Justification still owed: the student directed the removal without a one-line reason when asked; the trigger was the updated task spec dropping the coverage requirement.
- **Concepts explained:** The task spec lives in the `tasks` repository and the template copy can lag behind it; a coverage `include` without thresholds still measures everything but stops gating the build.
- **TODO:** Feature 2 — `SearchBar` (controlled input, metric/imperial selector); then Features 3–7 with tests written alongside each one.

## 2026-12-14 — Feature 2: SearchBar, layout and the testing-strategy decision

- **Did:** Implemented `SearchBar`: controlled city input, `metric`/`imperial` selector, submit button, all with accessible names (`aria-label`). Added layout and styles: `App` with heading + container, `src/index.css` and `src/components/SearchBar.css` (CSS variables, `focus-visible`, BEM). Wrote behavior tests for `SearchBar` (render with options, typing updates the input, submit calls `onSearch` with city + units, empty input does not submit); replaced the placeholder expectation so the `App` smoke test now asserts the real heading. `pnpm test`: 5 passed.
- **Options considered:** Testing strategy — asserting user-visible behavior vs implementation details; network mocking via Vitest mocks vs MSW. Criteria: what the user can perceive, what the cross-check reads as behavior, and how the real client code runs in tests. Reading: `docs/README.md` → Vitest / React Testing Library links.
- **Decision & justification:** Behavior = what `userEvent` simulates, because it reproduces the full process of the user interacting with the browser; network mocking = MSW, because it intercepts at the network level so tests run the real client code and verify the HTTP contract.
- **Concepts explained:** role-based queries and accessible names in RTL; `vi.fn()` as a spy for prop callbacks; awaited `userEvent` calls.
- **TODO:** Feature 3 — fetch in `App` via `useEffect` with cleanup (loading/error states, console stays clean — the `console.log` stub in `App.tsx:17` must go); set up MSW for the weather API.

## 2026-12-14 — CSS organization and base styles

- **Did:** Agreed how CSS is organized, then added base styling: `src/index.css` (page-level defaults — font, palette, background; things that belong to no single component) and `src/components/SearchBar.css` (search form styles), each imported where it is used. Verified `tsc`, lint, and oxfmt stay clean.
- **Options considered:** (A) one global stylesheet, (B) a CSS file per component, (C) CSS Modules. Criteria: number of files vs one-file convenience; class-name collision risk at this project size (BEM naming keeps it low); where you look when editing a component's styles.
- **Decision & justification:** Option B — a CSS file per component, student's words: "в целом будет легче в будущем править" — each component's styles live next to the component that owns them.
- **Concepts explained:** Page-level defaults have no owning component, so they stay in a small global file; `font: inherit` on form controls so they match page typography (controls don't inherit fonts by default); `focus-visible` outlines so keyboard users can see focus.
- **TODO:** Add accessible names (`aria-label`) to the search input and units select — RTL output shows `textbox`/`combobox` with `Name: ""`, which will make role-based tests brittle; replace `as Units` in the select handler with a type guard; remove the stray `{' '}` in the SearchBar markup (flex `gap` now handles spacing). The template heading/paragraph in `App` were restored by the student mid-session (uncommitted) — the placeholder paragraph will be replaced as the search/results layout takes shape.

## 2026-12-14 — useEffect cleanup decision for the fetch layer

- **Did:** Decision recorded; implementation follows next.
- **Options considered:** `AbortController` vs an ignore-stale-response flag vs a combination, for the search fetch and later the per-item refetch. Criteria: behavior on two rapid searches in a row, state updates after unmount, duplicate requests, testability of each approach. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** `AbortController` — the more modern approach, and it saves resources and traffic: the request is actually cancelled in flight instead of completing and being discarded.
- **Concepts explained:** canceling a fetch in flight vs ignoring a completed response.
- **TODO:** Implement Feature 3 — search state in `App`, fetch driven by `useEffect` with AbortController cleanup, loading and human-readable error UI, clean console (remove the `console.log` stub in `App.tsx:17`); MSW for the weather API in tests.

## 2026-12-14 — Component folder structure

- **Did:** Moved `SearchBar` into its own folder (`src/components/SearchBar/`): component, styles and tests now live together, one folder per component.
- **Options considered:** (A) flat `src/components/`, (B) a folder per component, (C) defer until after cross-check. Criteria: final file count, what the reviewer sees in the PR diff, import churn, minutes spent vs the remaining features.
- **Decision & justification:** Option B — a folder per component: so ~12 files are not scattered flat in one `components/` folder, and each component has its own place holding the component, its styles and its test together.
- **Concepts explained:** moving files changes relative import paths (`../types` → `../../types`).
- **TODO:** Feature 3 — search state in `App`, fetch via `useEffect` with AbortController, loading/error UI.

## 2026-12-14 — Feature 3: weather fetch, loading and error states

- **Did:** Implemented the search fetch: the request lives in `App` state, the fetch runs in a `useEffect` with an `AbortController` (cleanup aborts both the geocoding and forecast requests), with a loading indicator and a human-readable error in the UI; the `console.log` stub is gone. Added `src/api/openMeteo.ts` (geocoding → forecast, `encodeURIComponent`, `response.ok` checks, "City not found") and `WeatherCard` with weather-code descriptions. Set up MSW (`src/test/server.ts`, `handlers.ts`, wired in `vitest.setup.ts`). Tests: loading→success, city-not-found, and a race test (slow first search, fast second — the stale response is ignored), plus `WeatherCard` unit tests. `pnpm test`: 10 passed.
- **Options considered:** no new decision points this step — the state tool and the effect-cleanup approach were decided earlier.
- **Decision & justification:** none new; prior decisions applied as logged.
- **Concepts explained:** telling `AbortError` apart from real errors in `catch`; request races and why cleanup must abort both requests.
- **TODO:** Feature 4 — the saved-locations reducer (`add` / `remove` / per-item `refetch` lifecycle), mapping `WeatherResult` into the fixed `SavedLocation` shape (`id`, `tempC`, `code`, `fetchedAt`), a Save button and the `SavedLocations` list.

## 2026-12-14 — Feature 4 + 6: saved-locations reducer, list and per-item refetch

- **Did:** Implemented the collection with `useReducer` (as decided earlier): a pure reducer (`add` / `remove` / `start` / `success` / `error`) in `src/state/savedLocations.ts` with immutable updates — changed item is a new object, others keep their references. `createAddAction` maps `WeatherResult` into the fixed `SavedLocation` shape and normalizes temperature to `tempC` via `toCelsius` (`utils/temperature.ts`; `formatTemperature` converts back for display). Extracted `WeatherSearch` (search state + fetch effect) out of `App`; `SavedLocationItem` drives the per-item refetch lifecycle through a `useEffect` keyed on status, with `AbortController` and `isAbortError` — the effect-cleanup requirements of Feature 6. Reducer unit tests run without rendering and assert reference identity and non-mutation. `pnpm test`: 17 passed.
- **Options considered:** no new decision points this step — the reducer and the AbortController approach were decided earlier and applied here.
- **Decision & justification:** none new; prior decisions applied as logged.
- **Concepts explained:** normalizing the stored temperature to `tempC` and converting for display; a per-item effect keyed on status changes.
- **TODO:** Feature 5 — `useLocalStorage` persistence; Feature 7 — Error Boundary with a test trigger; UI tests for the saved list; deploy + PR.

## 2026-12-14 — Feature 5: persistence via the useLocalStorage hook

- **Did:** Extracted a reusable `useLocalStorage` hook (`src/hooks/useLocalStorage.ts`): lazy read of the stored value with a corrupted-JSON fallback, an effect that writes on every change, `[value, setValue] as const`. The saved-locations collection in `App` now lives through it (key `savedLocations`), so locations persist across reloads; `App` bridges the reducer to the persisted state with a stable `dispatch` callback. Hook tests via `renderHook`: initial value, reading an existing value, corrupted JSON fallback, write on mount, updates, functional updates; `localStorage.clear()` added between tests in `vitest.setup.ts`. `pnpm test`: 23 passed.
- **Options considered:** no new decision points this step — custom-hook extraction was agreed in principle earlier (reusability and testability are the triggers).
- **Decision & justification:** none new this step.
- **Concepts explained:** the lazy `useState` initializer runs once; `renderHook` for testing custom hooks without a host component.
- **TODO:** Feature 7 — Error Boundary (class component) with a test-trigger button; deploy to GitHub Pages; PR with the live link; final log pass.

## 2026-12-14 — Feature 7: Error Boundary design and implementation

- **Did:** Implemented the Error Boundary — the only class component (`getDerivedStateFromError` → fallback, `componentDidCatch` → `console.error` with the error and componentStack). It wraps the content area only, not the whole page; the fallback shows a human-readable message with `role="alert"` and a Try again button that resets `hasError`. Added `ErrorTrigger`, which throws during the render that follows a click. Tests: children pass through untouched, fallback appears and the error is logged when a child throws, recovery works via Try again; `console.error` is mocked in the boundary tests. `pnpm test`: 27 passed.
- **Options considered:** where the boundary sits (whole app vs content area), what the fallback shows and how the user recovers, what is logged vs surfaced to the user, and how the test button demonstrates it. Reading: `docs/README.md` → React Error Boundary.
- **Decision & justification (student's words):** the boundary wraps only the content part — when it falls, the page header stays in place and it is clear that one block failed; the fallback shows human text and a Try again button that resets `hasError`; logging happens only in `componentDidCatch` via `console.error` — the only allowed place for side effects, and in production caught errors do not bubble up to `window.onerror`, so the boundary must log itself; the trigger throws during render, not in `onClick`, because Error Boundaries do not catch event-handler errors.
- **Concepts explained:** boundaries catch render-phase errors, not handler errors; mocking `console.error` to keep test output clean.
- **TODO:** Deploy to GitHub Pages — set the Vite `base` to the module path first; open the PR into `functional-components` with the live link; final log pass.

## 2026-12-14 — Feature 8: coverage push

- **Did:** Added behavior tests through the full save flow (search → save → the list renders the saved item with details → refetch → remove → empty state), `formatTemperature` unit tests, and MSW-driven API error branches (geocoding service failure, forecast without `current_weather`). Coverage after: 96.89% statements, 88% branches, 100% functions, 97.43% lines. Also added a favicon.
- **Options considered:** none — test ideas came from the coverage gap map (saved-locations components at 0%).
- **Decision & justification:** none new this step.
- **Concepts explained:** reading a coverage table as a to-test map.
- **TODO:** Verify Pages source is GitHub Actions, redeploy; open the PR into `functional-components` with the live link; final log pass.

## 2026-12-14 — Submission: deploy and pull request

- **Did:** Deployed the module to GitHub Pages (workflow run #12, success) — the app is live at https://azizshik.github.io/rss-react/functional-components/. Opened PR #1 from `functional-components_AzizShik` into `functional-components` with the filled checklist and the live link. Final state: 33 tests in 7 files, coverage 96.89% statements / 88% branches / 100% functions / 97.43% lines; CI green; deploy green; the app was verified live.
- **Options considered:** none — final submission step.
- **Decision & justification:** none.
- **Concepts explained:** `actions/configure-pages` requires Pages source set to GitHub Actions before the deploy workflow can run.
- **TODO:** Task complete and submitted before the deadline. Next: cross-check, then Task 2 (routing) — same discipline: read the branch, decide first, log, then build.
