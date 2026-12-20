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
