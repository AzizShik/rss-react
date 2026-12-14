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
