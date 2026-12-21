# Decision log — Character Catalog (Task 2)

## 2026-12-19 — Merge template updates from upstream

- **Did:** Created the working branch `routing_AzizShik` from `origin/routing`, then pulled the latest template changes from `upstream/routing` (`--allow-unrelated-histories`): YAML frontmatter fixes in the coaching skills and the coverage `include` fix in `vite.config.ts` (15 files). Resolved add/add conflicts by taking the template versions. Verified: harness check, lint, tests, build — all green.
- **Options considered:** Workflow step, not a task decision point.
- **Decision & justification:** Merge instead of working from the stale snapshot the template copy was created from.
- **Concepts explained:** Template-created repositories have unrelated histories, so syncing needs `--allow-unrelated-histories`.
- **TODO:** Read `docs/TASK.md` and `docs/router.md`; decide router choice and log it before implementing.

## 2026-12-20 — Router choice

- **Did:** Chose the router before any implementation code; no feature code written yet.
- **Options considered:** React Router vs TanStack Router. Criteria presented: API actually used (nested layouts, params, search params), data-loading model, type safety for URL params/search, boilerplate and generated code, learning/bundle cost, pairing with later state/query choices ("library paths" — mentioned without steering), and time to the deadline. Reading pointed to: `docs/router.md` → Getting Started / API Reference, and the official TanStack Router overview.
- **Decision & justification:** React Router — student: it is the standard for React apps and fits this simple app without adding extra complexity.
- **Concepts explained:** URL-driven routing (path params vs search params), nested layout via `Outlet`, catch-all 404 routes; React Router declarative mode (`BrowserRouter` + JSX `Routes`) vs data mode (`createBrowserRouter` + loaders) as a preview; TanStack Router's inferred route-tree types, `validateSearch` schemas, built-in loader cache, and file-based route generation.
- **TODO:** Decide data vs declarative mode (if React Router) and log it before setting up the router.

## 2026-12-20 — React Router mode

- **Did:** Chose the React Router mode, installed `react-router`, and scaffolded the declarative setup: `BrowserRouter` in `main.tsx`, `Routes` with `AppLayout` (`NavLink` + `Outlet`), a placeholder catalog index, About, and a catch-all 404. Routing tests (/, /about, unknown route) added; lint/format/tests/build green.
- **Options considered:** Declarative mode (`BrowserRouter` + JSX `Routes`, data fetched in components via hooks) vs data mode (`createBrowserRouter` + route `loader`s, `useLoaderData`, `errorElement`). Criteria presented: app size/complexity, where loading/error states live, testability, familiarity with `useEffect` fetching. Reading pointed to: `docs/router.md` → declarative/data-mode links.
- **Decision & justification:** Declarative mode — student: simpler to set up, and loading can be managed locally inside components.
- **Concepts explained:** Declarative vs data mode setup and data-loading location; loaders and `useNavigation`/`errorElement` in data mode; manual loading/error handling with hooks in declarative mode.
- **TODO:** Decide URL schema for pagination/detail/search before building the catalog list; About page still needs final author info / course link.

## 2026-12-20 — URL schema

- **Did:** Chose the URL schema before building the catalog list; no list code written yet.
- **Options considered:** A — page/search in query (`?page=2&search=rick`), selected detail as a path param; B — page and id in path (`/:page/:id`); C — everything in query, including the selected item. Criteria presented: shareable/bookmarkable links, back/forward behavior, visible state matching the URL, segment collisions, closing detail while preserving page+search, and parsing ergonomics. Reading pointed to: `docs/router.md` → URL values and `useParams`/`useSearchParams` hooks.
- **Decision & justification:** Variant A — student: C is eliminated because it cannot use `useParams`; B risks collisions and splits logic awkwardly (`page` in `useParams` vs search in query); A separates concerns logically — `useParams` for the selected item's identity, `useSearchParams` for page/search filters.
- **Concepts explained:** Path params model resource identity, search params model filters/state; catch-all `*` only fires when no route matches, so a root-level `:id` segment can swallow unknown single-segment URLs (static segments like `about` still rank higher).
- **TODO:** Decide exact detail segment (`/:id` vs `/characters/:id`) before master-detail; then build the list with URL-synced pagination and search.

## 2026-12-20 — Catalog list with URL-synced pagination

- **Did:** Added typed Rick & Morty API client (`src/api/characters.ts`), `CatalogPage` fetching the list from `?page=`/`?search=` via `useSearchParams`, Prev/Next controls that update the URL, loading/error/empty states, normalization of a missing/invalid `page` to `?page=1` (replace), and routing+pagination unit tests with mocked `fetch`. Lint, tests, and build green.
- **Options considered:** URL schema options from the previous entry; pagination implemented by updating search params (preserving other params) rather than component state.
- **Decision & justification:** URL schema variant A as logged above (student's reasoning quoted there); page is parsed from the query on every render, defaulting to 1 when missing/invalid.
- **Concepts explained:** `AbortController` cleanup in effects; deriving loading state from a query key instead of synchronous `setState` in an effect (linter `react/set-state-in-effect`); API 404 on no matches mapped to an empty page; visibility of pagination only after data loads.
- **TODO:** Search control (resets page to 1 in URL); decide detail segment before master-detail; About page still needs final author info / course link.

## 2026-12-20 — Detail segment in URL

- **Did:** Chose the exact detail path segment before master-detail; no detail code written yet.
- **Options considered:** Root-level `/:id` vs namespaced `/characters/:id`. Criteria presented: collisions (a root `:id` swallows unknown single-segment URLs instead of the 404 catch-all), readability of shared links, and room for future top-level routes.
- **Decision & justification:** `/characters/:id` — student: it adds a namespace and makes the route predictable.
- **Concepts explained:** Static path segments create a namespace that protects the catch-all 404; `useParams` will read the `id` segment in the detail route.
- **TODO:** Build master-detail (`/characters/:id` rendered via `Outlet`, preserving `?page=`/`?search=` in the URL on open/close); search control still pending.

## 2026-12-21 — Search mode, detail structure, item navigation

- **Did:** Chose the remaining catalog sub-decisions, then implemented them: debounced `SearchControl` writing `?search=` and resetting `page` to 1, catalog route restructured as a parent rendering the list plus `Outlet` with `characters/:id` detail child, list items as `<Link>` preserving the current query, close link returning to `/` with the same query, and inline "Character not found" panel for unknown ids. Added `fetchCharacterById` (404 → `null`). Tests added for debounce+reset, open/close detail, and unknown id; lint clean, coverage ~89% statements.
- **Options considered:** Search — live URL update per keystroke vs debounced URL update vs local input with submit. Detail structure — nested child of the catalog route (list + `Outlet`) vs separate detail route with its own list. Item opening — `<Link>` vs programmatic `useNavigate`; invalid id — inline "not found" panel vs redirect to 404.
- **Decision & justification:** Search: debounced update (~300 ms) — student: visible state stays in the URL and request count stays low. Detail structure: nested child of the catalog route — student: the alternative violates the "detail beside the list" requirement and duplicates loading. Item opening: `<Link to={/characters/${id}?current-query}>` — student: React Router docs reserve `Link`/`NavLink` for direct user navigation and `useNavigate` for non-interactive transitions. Invalid id: show "not found" inside the detail panel without redirecting — student: the list stays visible so another item can be picked immediately without losing context.
- **Concepts explained:** Debounce as a bridge between local input state and URL-as-source-of-truth; parent catalog route cannot be an `index` route once it has children (index routes cannot have children); `<Link>` vs `useNavigate` semantics in React Router docs.
- **TODO:** Playwright E2E specs (paginate, open/close detail, search, 404); About page final author info / course link; deploy with SPA fallback and PR into `routing`.

## 2026-12-21 — E2E structure (Playwright)

- **Did:** Chose the page-object structure, then implemented `e2e/catalog-page.ts` (role-based locators and scenario actions) and `e2e/catalog.spec.ts` with four journeys — pagination, search with page reset, detail open/close, and 404 with link back — replacing the starter smoke spec. All 4 pass headlessly against the built app (`pnpm build && pnpm preview`); lint clean.
- **Options considered:** A — inline locators directly in specs; B — page-object helper collecting locators/actions in one class. Journeys fixed by the task: pagination, open/close detail, search, 404.
- **Decision & justification:** B (page object) — student: inline locators would spread across four specs and any markup change would need edits in several places; a page object collects locators in one class, specs read as scenarios, and fixes land in one place.
- **Concepts explained:** Page-object pattern for Playwright (role-based locators encapsulated behind scenario-level actions); E2E asserts user-visible behavior and URL against the built app.
- **TODO:** About page final author info / course link; deploy with SPA fallback; push branch and open PR into `routing` with live link.

## 2026-12-21 — Submission push and CI check

- **Did:** Pushed `routing_AzizShik` to origin. CI run #25 (`c0328eb`): `check` job green (harness, lint, format, coverage, build), `e2e` job failed at `pnpm e2e` although the same specs pass locally against the built app. Re-pushing to rerun the pipeline and distinguish a transient failure from a CI-environment one.
- **Options considered:** none — submission step.
- **Decision & justification:** none new this step.
- **Concepts explained:** Deploy chain — push triggers CI, and on CI success the Pages workflow builds with `--base=/rss-react/routing/`, publishes to the `pages-builds` branch (`site/routing/` plus `site/404.html` SPA fallback); live URL is `https://azizshik.github.io/rss-react/routing/`.
- **TODO:** Verify a green CI run and the live build at the URL above, then open the PR into `routing` with the live link.

## 2026-12-21 — Submission: deploy verified live

- **Did:** CI run #26 on `bfabc6a` passed (both jobs); the Pages workflow built the module and saved it to `pages-builds` (`site/routing/`). Verified live at https://azizshik.github.io/rss-react/routing/ and verified SPA fallback: a direct visit to `/routing/characters/1?page=1` serves the app (`site/404.html` copy). Final local state before submission: 8 unit tests, coverage ~89% statements, 4 Playwright E2E journeys passing locally and in CI run #26 (run #25 failed only in the CI `e2e` job and passed on rerun).
- **Options considered:** none — final submission step.
- **Decision & justification:** none new this step.
- **Concepts explained:** `workflow_run` chained deployment (CI success → Pages build with `--base` → publish to `pages-builds`); GitHub Pages custom 404 as SPA fallback.
- **TODO:** Open the PR from `routing_AzizShik` into `routing` with the live link above; cross-check after submission.

## 2026-12-21 — Basic styling pass

- **Did:** Added plain CSS (`src/index.css`, imported in `main.tsx`): sticky header with active-link styling, responsive character card grid with hover lift, styled search input and pill pagination buttons, sticky detail panel, centered 404, and a mobile breakpoint stacking the detail below the list. Verified visually with Playwright screenshots of the built app (list and detail views); unit tests and 4 E2E journeys still pass.
- **Options considered:** none — presentation polish after the functional pass; no component library (course rule), plain CSS only.
- **Decision & justification:** none new this step (styling was not a gated decision point).
- **Concepts explained:** BEM-like class naming by area (`.app-nav`, `.character-card`, `.detail-panel`); `position: sticky` for header/detail; CSS grid `auto-fill/minmax` for responsive cards without media queries per breakpoint.
- **TODO:** Open the PR from `routing_AzizShik` into `routing` with the live link; cross-check after submission.

## 2026-12-21 — Fix deployed subpath routing (basename)

- **Did:** Student reported the live URL showing the app's 404 page. Cause: the Pages build uses `--base=/rss-react/routing/`, but `BrowserRouter` had no `basename`, so the pathname `/rss-react/routing/` matched only the catch-all `*` route. Fixed with `basename={import.meta.env.BASE_URL}` in `main.tsx` (locally `/`, on Pages the module subpath), added a regression test rendering under `MemoryRouter basename="/rss-react/routing"`, and verified by screenshot both locally (build+preview with `--base=/rss-react/routing/`) and on the live URL after redeploy. Earlier deploy verification only checked HTML/assets, not the rendered route — that gap is what let this through.
- **Options considered:** none — bug fix.
- **Decision & justification:** none new this step.
- **Concepts explained:** Vite `BASE_URL` mirrors the build `--base`; React Router `basename` is stripped before route matching and prepended to generated links.
- **TODO:** Open the PR from `routing_AzizShik` into `routing` with the live link; cross-check after submission.
