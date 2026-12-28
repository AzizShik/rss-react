# Decision log — Mini-shop (Task 3)

## 2026-12-27 — State library choice

- **Did:** No code implemented yet; recorded the state-library decision before any store setup.
- **Options considered:** Redux Toolkit vs Zustand. Criteria pointed to: structure vs boilerplate, selective subscriptions (partial updates), immutability model, tooling/persistence middleware, testability and store reset between tests, and the Task 4 query-library pairing (Redux → RTK Query, Zustand → TanStack Query). Reading: `docs/state-management.md` — Redux Toolkit Path, Zustand Path, and Questions to weigh.
- **Decision & justification:** Redux Toolkit — «Это мой первый проект, поэтому хочу сначала разобраться в классике, как устроены стор, слайсы и поток данных. Потом на этой базе будет легко понять и более лёгкие штуки вроде Zustand.»
- **Concepts explained:** Decision gate (no implementation before a logged choice); selective subscriptions as the partial-updates criterion; the Task 4 pairing reminder without steering the choice.
- **TODO:** Decide store shape / slices, then Context-vs-store split, before installing/configuring the library.

## 2026-12-27 — Store shape / slices

- **Did:** No code implemented yet; recorded the store-shape decisions.
- **Options considered:** (a) separate `products` + `cart` slices vs cart-only-in-store vs one combined shop slice; (b) cart item as `{ id, quantity }` vs a full copy of the product object; (c) item count/totals stored in state vs derived via selectors. Criteria pointed to: server data vs client state, duplication/stale price-name risk, who reads the state and selector granularity for partial updates, slice/selector testability, and what is simple to persist to `localStorage` and rehydrate. Reading: `docs/state-management.md` Redux Toolkit Path (Redux Essentials, Getting Started) and React Redux Hooks.
- **Decision & justification:** (a) two slices, (b) `{ id, quantity }`, (c) derived via selectors — «хочу разделить серверные данные (products) и клиентский стейт (cart), держать единый источник правды без дублирования цены/названия (в localStorage сохранять только { id, quantity }), а все итоги считать чистыми селекторами — так проще тестировать логику и в Task 4 можно будет безболезненно перенести products в RTK Query».
- **Concepts explained:** Normalized cart items vs embedded product copies; stored vs derived state (totals/item count); selectors as pure, separately testable functions.
- **TODO:** Decide Context-vs-store split (theme vs cart), then cart persistence approach and testing/E2E scope, before installing/configuring the library.

## 2026-12-27 — Context vs store split (theme vs cart)

- **Did:** No code implemented yet; recorded which concerns live in Context vs the Redux store. This also forms the basis for the Feature 6 written rationale.
- **Options considered:** Theme and cart each placed in React Context or in the Redux store, weighed against: how often the value changes, how many components read it / how deeply it is needed (prop drilling), and whether selective subscription is needed (Context re-renders every consumer on any value change; `useSelector` subscribes to a slice). Reading: `docs/context-api.md` — Understanding Context API (`createContext`, Passing Data Deeply with Context).
- **Decision & justification:** Theme → React Context — «Она меняется редко, но нужна почти всем компонентам на странице (чтобы не было prop drilling). У Context нет избирательной подписки — при смене значения перерисуются все потребители, но для темы это и есть нужное поведение, потому что весь интерфейс должен обновиться.» Cart → Redux Toolkit — «Она меняется часто и требует сложной логики (добавление, удаление, подсчёт итогов, синхронизация с localStorage). Благодаря избирательной подписке (useSelector), изменение корзины перерисует только те компоненты, которые реально зависят от изменившихся данных (например, бейдж счётчика в хедере или flyout), не задевая несвязанный UI.»
- **Concepts explained:** Context has no selective subscription — every consumer re-renders on value change; selective subscriptions via selectors/`useSelector` in the store; change frequency and consumer breadth as placement criteria.
- **TODO:** Decide cart persistence approach, then testing strategy and E2E scope/structure, before installing/configuring the library.

## 2026-12-27 — Cart persistence approach

- **Did:** No code implemented yet; recorded how the cart will be persisted to `localStorage`.
- **Options considered:** (1) third-party persistence library (middleware + automatic rehydration) vs (2) manual sync at store setup — synchronous read into `preloadedState` plus writes via `store.subscribe`/listener middleware vs (3) custom hook/`useEffect` in a UI component syncing the slice. Criteria pointed to: where the sync logic lives (store layer vs UI component), rehydration timing and corrupt/stale-data handling, testability (what must be mocked), dependency cost, and persisting only the cart slice (`{ id, quantity }`). Reading: `docs/state-management.md` — Redux resources / RTK docs.
- **Decision & justification:** Variant 2 — synchronous read in `preloadedState`, writes via listenerMiddleware or `store.subscribe` at store setup — «логика персистентности остаётся в слое стора, UI-компоненты про localStorage не знают; нет лишних зависимостей; корзина восстанавливается до первого рендера с защитой через try/catch и валидацией, в localStorage пишется только cart ({ id, quantity }), а функции чтения/записи легко тестировать отдельно».
- **Concepts explained:** Rehydration via `preloadedState` before first render; defensive parsing/validation of persisted data; keeping persistence out of UI components; isolating read/write helpers for unit testing.
- **TODO:** Decide testing strategy and E2E scope/structure, then start implementation (install Redux Toolkit / react-redux).

## 2026-12-27 — Testing strategy & E2E scope/structure

- **Did:** No code implemented yet; recorded the unit/component and E2E test plan.
- **Options considered:** Unit/component — pure unit tests for slice/selectors/persistence helpers plus RTL component tests with a real store (`renderWithStore`, fresh store per test) vs RTL tests with mocked `react-redux` hooks; network mocked via `vi.spyOn(globalThis, 'fetch')` with local fixtures. E2E — required journeys (add to cart, change quantity, cart persists across navigation, theme toggle) plus reload persistence and remove item; inline role-based locators vs page-object helper; FakeStore stubbed via Playwright `page.route` with local fixtures vs hitting the real API; clean context/`localStorage` per test. Criteria: user-visible behavior vs implementation details, test isolation/reset, coverage thresholds, CI reliability/determinism. Reading: `docs/README.md` decision map — Vitest/RTL and Playwright/Mock APIs.
- **Decision & justification:** Unit/component variant 1 — «Редьюсеры, селекторы и хелперы персистентности покрываю чистыми юнит-тестами, а компоненты тестирую через RTL с реальным стором (renderWithStore, свежий стор на каждый тест), чтобы проверять user-visible поведение, а не моки хуков. Сеть в юнит-тестах мокаю через vi.spyOn(globalThis, 'fetch') с локальными фикстурами.» E2E — all required journeys plus persistence across reload and remove item; inline role-based locators (`getByRole`, `getByText`) without a heavy page object unless duplication appears; clean context/`localStorage` per test; FakeStore stubbed via `page.route` with local fixtures «чтобы тесты были быстрыми, детерминированными и не падали в CI из-за чужого сервера».
- **Concepts explained:** Behavior vs implementation testing with a real store; fresh-store isolation per test; fetch mocking in unit tests; E2E network stubbing with `page.route`; test isolation via clean browser context.
- **TODO:** Light router decision (React Router / TanStack Router / none), then start implementation (install Redux Toolkit / react-redux).

## 2026-12-27 — Router choice

- **Did:** No code implemented yet; recorded the routing decision. All gated decisions for the implementation phase are now logged.
- **Options considered:** React Router (declarative mode) vs TanStack Router vs no router (in-component view switching). Criteria pointed to: what «cart persists across navigation» (Feature 4 and the E2E journey) actually requires — real URL routes vs a mounted flyout during view switches; setup cost vs prior knowledge from Task 2 (Routing); fit with the rest of the stack («library paths»); E2E implications. Reading: `docs/router.md` — Getting Started with React Router, Basic Routing.
- **Decision & justification:** React Router, declarative mode — «уже знаком(а) с ним, поэтому настройка займёт минимум времени и не отвлечёт от основной темы (RTK); при этом он даёт честные URL-маршруты для проверки cart persists across navigation в E2E (включая переходы и кнопку «Назад»)».
- **Concepts explained:** Declarative routing with real URL routes as a testable navigation surface; routing as a light, non-graded decision in this task.
- **TODO:** Start implementation in small steps: install `@reduxjs/toolkit`, `react-redux`, `react-router`; then types and the two-slice store.

## 2026-12-27 — Step 1: dependencies and types

- **Did:** Installed `@reduxjs/toolkit`, `react-redux`, `react-router` (`package.json`, `pnpm-lock.yaml`). Student created `src/types.ts` with `Product`/`ProductRating`, `CartItem` (`{ id, quantity }` only), `CartState`, `ProductsState`. Verified: `pnpm build`, `pnpm lint`, and `oxfmt --check src/types.ts` all pass; no `any`/`ts-ignore`.
- **Options considered:** No new design choice this step; shapes follow the logged store-shape decision (two slices, normalized cart items). Cart item id is typed as `Product['id']` — indexed access type as a single source of truth.
- **Decision & justification:** Proceeding per the logged decisions above; in the student's words, if the API id type ever changes (e.g. to a string UUID), only `Product` changes and TypeScript highlights every dependent place (reducers, selectors, helpers) instead of silently allowing a mismatch.
- **Concepts explained:** Indexed access types (`Product['id']`) as a single source of truth; product shape mirrors the FakeStore API response.
- **TODO:** Commit decisions + dependencies + types. Next: cart slice (add/remove/set quantity) with pure unit tests for the reducers.

## 2026-12-27 — Step 2: cart slice

- **Did:** Student implemented `src/store/cartSlice.ts` — `add` (increment existing or push `{ id, quantity: 1 }`), `remove`, `setQuantity` (absolute value; `<= 0` removes the item; unknown id is a no-op; fractional quantities are skipped via a `Number.isInteger` guard) — and pure reducer tests in `src/store/cartSlice.test.ts` (8 tests, including the fractional-quantity guard). Verified: `pnpm exec vitest run src/store/cartSlice.test.ts` → 8 passed; `pnpm build`, `pnpm lint`, `oxfmt --check` clean; no `any`/`ts-ignore`. Step 1 was committed as `cf23c3a`.
- **Options considered:** No new design choice; behavior follows the logged store-shape and persistence decisions. Reducers use Immer draft mutation via RTK, which is permitted (the penalty is for mutating real state outside reducers).
- **Decision & justification:** Proceeding per logged decisions; deadline noted by student: 2026-12-29 03:00 — remaining steps are sequenced store → theme → UI → tests/E2E → deploy/PR.
- **Concepts explained:** Immer draft mutation inside RTK reducers produces a new immutable state (student explained: draft is a Proxy, previous state untouched, structural sharing for unchanged branches); pure reducer testing via `reducer(state, action)`; `toEqual` (deep equality) vs `toBe` (reference equality — stricter for no-op reducers, which return the same state reference).
- **TODO:** Commit cart slice. Next: store setup (`configureStore`, typed hooks), products slice with fetch, derived selectors (item count, totals), persistence helpers + `preloadedState`/listener — the store layer, then theme Context and UI.

## 2026-12-27 — Products fetch approach

- **Did:** No code implemented yet; recorded the products-loading approach before writing the products slice.
- **Options considered:** `createAsyncThunk` (generated pending/fulfilled/rejected lifecycle actions handled in `extraReducers`) vs a manual thunk dispatching plain actions. Criteria pointed to: boilerplate volume, loading/error handling ergonomics, testability under the already-decided `fetch` mock, and ease of replacement by RTK Query in Task 4.
- **Decision & justification:** `createAsyncThunk` — «Это стандарт в RTK: он сам генерирует pending, fulfilled и rejected, избавляет от лишнего кода и легко подключается в extraReducers в productsSlice».
- **Concepts explained:** Async thunk lifecycle actions and `extraReducers`; product loading status/error as slice state.
- **TODO:** Implement products slice (fetch from FakeStore API, `status`/`error` in state) with tests; then store setup with persistence and derived selectors.

## 2026-12-27 — Step 3: products slice

- **Did:** Student implemented `src/store/productsSlice.ts` — `fetchProducts` via `createAsyncThunk<Product[], void>` (GET FakeStore API, throws on non-OK HTTP), `extraReducers` handling pending/fulfilled/rejected into `status`/`error`/`items`; extended `ProductsState` with `RequestStatus` union and `error: string | null`; integration tests with real store + mocked `fetch` (`new Response(...)` fixtures, no `any`) in `src/store/productsSlice.test.ts` (success, HTTP 500, network rejection). Verified: both slice test files → 11 passed; `pnpm build`, `pnpm lint`, `oxfmt --check` clean. Cart slice was committed as `bad1b1c` and pushed.
- **Options considered:** No new choice; follows the logged `createAsyncThunk` decision.
- **Decision & justification:** Proceeding per logged decisions.
- **Concepts explained:** Async thunk lifecycle in `extraReducers`; testing a thunk through a real store with mocked `fetch`; `status`/`error` as fetched-data state; a plain `throw` lands in `action.error` with empty `action.payload`, whereas returning `rejectWithValue(...)` from the thunk API is what populates `action.payload` (student explained).
- **TODO:** Commit products slice. Next (Step 4): store factory + typed hooks, persistence helpers (`preloadedState`, subscribe/listener writes, validation), and derived selectors (item count, totals) with tests.

## 2026-12-27 — Step 4: store, persistence, selectors, hooks

- **Did:** Student implemented `src/store/persistence.ts` (`loadCart` with `unknown` + type guards, invalid entries filtered, corrupt/missing data → empty cart; `saveCart` writes only `{ id, quantity }`), `src/store/store.ts` (`createStore` factory with `preloadedState` from `loadCart()`, `store.subscribe` writes only when the cart slice reference changes; `RootState`/`AppDispatch`/`AppStore` types; singleton `store`), `src/store/hooks.ts` (typed `useAppDispatch`/`useAppSelector` via `withTypes`), and `src/store/selectors.ts` (`selectCartItems`, `selectProducts`, memoized `selectItemCount`/`selectTotalPrice` joining cart with products, unknown ids contribute 0). Tests: persistence (missing/corrupt/wrong-shape/invalid-items/roundtrip), selectors (empty, known, unknown-id), store integration (add persists only `{id,quantity}`, preloaded cart restored). Verified: full `pnpm test` → 22 passed; `pnpm build`, `pnpm lint`, `oxfmt --check` clean; no `any`/`ts-ignore`. Products slice was committed as `9c32f40`.
- **Options considered:** No new choice; follows logged persistence (variant 2: sync read into `preloadedState`, writes at store setup) and derived-selectors decisions.
- **Decision & justification:** Proceeding per logged decisions.
- **Concepts explained:** Defensive parsing of untrusted `localStorage` data via `unknown` + type guards; reference comparison in `store.subscribe` to write only on cart changes; memoized selectors with `createSelector`; store factory for fresh-store tests.
- **TODO:** Commit Step 4 (store test now proves a products-only dispatch — `fetchProducts.fulfilled` — does not write to `localStorage`, 23 tests pass). Next (Step 5): theme via Context (provider, toggle, `data-theme` effect) and wiring the store into the app.

## 2026-12-27 — Step 5: theme Context (routine scaffold)

- **Did:** At the student's request, the assistant wrote the routine scaffold `src/theme/ThemeContext.tsx` (provider with `'light' | 'dark'` state, stable `toggleTheme` via `useCallback`, `data-theme` effect on `<html>`, memoized context value via `useMemo`, `useTheme` hook throwing outside the provider) and formatted/lint-checked it. Initial context tests (`src/theme/ThemeContext.test.tsx`: initial light theme + `data-theme` attribute, toggle updates both) were likewise written by the assistant as routine scaffolding at the student's request and pass (2 tests, build/lint/fmt clean); the student adds the outside-provider case.
- **Options considered:** Role split clarified with the student: decisions are discussed and logged separately; the assistant may do small routine scaffolding tied to a logged decision, while the student writes core logic/tests and must be able to explain every line.
- **Decision & justification:** Theme in Context per the logged Context-vs-store decision; student explicitly asked the assistant to help with routine tasks while decisions remain theirs to discuss and record.
- **Concepts explained:** Memoized context value (student explained: without `useMemo` a new value-object reference on every provider render would re-render all `useTheme()` consumers even when the theme is unchanged); the `data-theme` attribute effect as the single permitted direct-DOM touchpoint; fail-fast hook outside a provider.
- **TODO:** Commit Step 5 (`ThemeContext.tsx` + tests, incl. the student-added outside-provider case; full suite 26 tests pass — one transient native crash on a parallel run, stable on reruns). Next (Step 6): UI — app wiring (store/theme providers, router), header with theme toggle and cart badge, product list, cart summary flyout, pages.

## 2026-12-27 — Step 6a: app wiring scaffold

- **Did:** Assistant routine scaffold: `src/App.tsx` is now the composition root (`Provider` with the singleton store → `ThemeProvider` → `BrowserRouter`), layout with `Header` and a sticky cart-flyout `<aside>` outside `<Routes>` so both stay mounted across navigation; routes `/` (HomePage placeholder) and `/cart` (CartPage placeholder) plus a catch-all redirect to `/`. Scaffold `src/components/Header.tsx` (brand + NavLinks only), `src/index.css` (theme CSS variables for `[data-theme='light'|'dark']`, layout/flyout basics), and the CSS import in `src/main.tsx`. Verified: full `pnpm test` → 26 passed (incl. the App smoke test), `pnpm build`, `pnpm lint`, `pnpm format` clean.
- **Options considered:** No new design choice; follows the logged React Router (declarative), Context-theme, and store decisions. Providers/router are composed in `App` so the existing App smoke test keeps working without extra wrappers.
- **Decision & justification:** Proceeding per logged decisions; student explained the `console.error` noise in the outside-provider test (React logs the thrown error and its origin as a side effect; `toThrow` catches it).
- **Concepts explained:** Layout outside `<Routes>` persists across navigation (Feature 4 mechanics); catch-all route redirect; theming via CSS variables keyed off `data-theme`.
- **TODO:** Commit Step 6a scaffold. Student completes Header (Step 6b: theme toggle button via `useTheme`, cart badge via `selectItemCount`), then product list and cart flyout (Step 6c).

## 2026-12-27 — Step 6b: Header

- **Did:** Student completed `src/components/Header.tsx` — theme toggle button via `useTheme()` (visible label shows the target theme, `aria-label` announces the switch direction), cart badge via `useAppSelector(selectItemCount)` rendered only when the count is positive. Verified: full `pnpm test` → 26 passed; `pnpm build`, `pnpm lint`, `oxfmt --check` clean; no `any`/`ts-ignore`. Note: `src/components/Header.tsx` was not yet tracked by git (missing from the 6a commit `c298c5b`) — to be included in the next commit.
- **Options considered:** No new choice; follows the logged Context-theme and derived-selectors decisions.
- **Decision & justification:** Proceeding per logged decisions.
- **Concepts explained:** Selective subscription through a memoized selector returning a primitive (re-render only when the count value changes); accessible naming of the toggle via `aria-label`.
- **TODO:** Commit Header (include `src/components/`). Next (Step 6c): product list with fetch dispatch and loading/error states, cart summary flyout with quantity controls, detailed-lines selector.

## 2026-12-28 — Step 6c-1: product list

- **Did:** Student implemented `src/pages/HomePage.tsx` (extracted from `App.tsx`, keeps the `<h1>Mini-shop</h1>` smoke-test heading), `src/components/ProductList.tsx` (reads products/status/error from the store, dispatches `fetchProducts()` only when `status === 'idle'`, renders loading / error with `role="alert"` / empty / grid states), and `src/components/ProductCard.tsx` (image, title, category, formatted price, rating, Add-to-cart button dispatching `add(product.id)` with a product-specific `aria-label`). Also restyled Header markup/classes and expanded theme CSS variables in `src/index.css`. Verified: full `pnpm test` → 26 passed; `pnpm build`, `pnpm lint`, `pnpm format` clean; no `any`/`ts-ignore`.
- **Options considered:** No new choice; follows the logged async-thunk and store-shape decisions.
- **Decision & justification:** Proceeding per logged decisions; deadline 2026-12-29 03:00, remaining work sequenced: cart flyout → component tests/coverage → E2E → README rationale → deploy/PR.
- **Concepts explained:** Fetch-on-mount guarded by `status === 'idle'`; rendering fetched-data lifecycle states (loading/error/empty/success) from the store.
- **TODO:** Commit product list. Next (Step 6c-2): cart summary flyout + `/cart` page with quantity controls and totals, detailed-lines selector.

## 2026-12-28 — Step 6c-2: cart summary flyout

- **Did:** Student implemented `selectDetailedCartItems` (memoized join of cart items with products, unknown ids skipped), `src/components/CartSummary.tsx` (line items with quantity −/+ controls and Remove, line totals, item count and grand total, empty state), `src/pages/CartPage.tsx`, and reworked `App.tsx` into a `SiteLayout` that hides the flyout `<aside>` on `/cart` via `useLocation` to avoid duplication. During review the student had overwritten `src/store/store.test.ts` with selector tests; restored it from HEAD (`git checkout HEAD -- src/store/store.test.ts`) and moved the detailed-selector test into `selectors.test.ts` (join order preserved, unknown id skipped). Verified: full `pnpm test` → 27 passed; `pnpm build`, `pnpm lint`, `pnpm format` clean; coverage 89.51% statements / 79.68% branches (above the 80/50 thresholds). Product list was committed as `ed6af90`.
- **Options considered:** No new choice; follows the logged derived-selectors and store-shape decisions.
- **Decision & justification:** Proceeding per logged decisions.
- **Concepts explained:** Derived detailed lines as a memoized selector joining two slices; avoiding duplicate cart UI on the cart page by conditioning layout rendering on the route.
- **TODO:** Commit flyout. Next (Step 7): component tests via a `renderWithProviders` helper (fresh store per test, mocked fetch for the list), then E2E specs (Step 8), README rationale, deploy and PR — all before the 2026-12-29 03:00 deadline.

## 2026-12-28 — Step 7: component tests

- **Did:** Assistant scaffolded `src/test/renderWithProviders.tsx` (fresh store per test with optional preloaded cart/products dispatched before render, `ThemeProvider`, `MemoryRouter` with `initialPath`). Student wrote component tests: `Header.test.tsx` (badge count for preloaded cart, no badge when empty, theme toggle text + `data-theme`), `ProductCard.test.tsx` (renders title/price, Add dispatches into the real store twice), `ProductList.test.tsx` (mocked `fetch` success renders cards, HTTP 500 shows `role="alert"`), `CartSummary.test.tsx` (preloaded rows/total, empty state, increase, decrease-to-zero removal, remove). Verified: full `pnpm test` → 39 passed (11 files); coverage 97.97% statements / 91.54% branches / 98.18% functions — above all thresholds; `pnpm build`, `pnpm lint`, `pnpm format` clean.
- **Options considered:** No new choice; follows the logged testing decision (real store via `renderWithProviders`, fresh store per test, mocked network, user-visible behavior).
- **Decision & justification:** Proceeding per logged decisions.
- **Concepts explained:** Testing components through a real store instead of mocked hooks; async queries (`findBy`) with mocked fetch; scoping assertions with `within`.
- **TODO:** Commit component tests + helper. Next (Step 8): Playwright E2E specs against the built app with `page.route` stubbing; then README rationale (Feature 6), deploy, and PR into `state-management`.

## 2026-12-28 — Step 8: E2E tests (Playwright)

- **Did:** Student replaced the starter example with `e2e/shop.spec.ts` — 7 headless specs against the built app (`pnpm build && pnpm preview` via the Playwright webServer): stubbed product loading + empty-cart initial state, add to cart (flyout/totals/badge), change quantity incl. decrease-to-zero removal, remove item recalculating the total, cart persistence across navigation to `/cart` and back (`goBack`), cart persistence across reload, and theme toggle (`data-theme` + button accessible name). FakeStore API stubbed per test via `page.route` registered in `beforeEach` with local fixtures; fresh context/`localStorage` per test. Verified by the assistant: `pnpm e2e` → 7 passed; `pnpm test` → 39 passed; lint/format clean.
- **Options considered:** No new choice; follows the logged E2E decision (inline role-based locators, `page.route` stubbing, clean context per test).
- **Decision & justification:** Proceeding per logged decisions.
- **Concepts explained:** Network stubbing with `page.route` before navigation; built-app (`preview`) testing matching grading conditions; retrying web assertions instead of sleeps.
- **TODO:** Commit component tests + E2E specs. Remaining: README rationale (Feature 6), deploy + live link, final checks, push and PR into `state-management` — before the 2026-12-29 03:00 deadline.

## 2026-12-28 — Step 9: GitHub Pages deploy configuration

- **Did:** Student chose GitHub Pages (as in the previous task) over Vercel. Assistant routine configuration: `vite.config.ts` sets `base: '/rss-react/state-management/'` only in the new `pages` build mode (default/local/E2E builds keep `/`), matching the student's established multi-module Pages layout where the `pages.yml` workflow on `main` auto-deploys each `state-management_*` push (on CI success) into `site/state-management/` under `https://azizshik.github.io/rss-react/state-management/`; `package.json` gains `build:pages` (`vite build --mode pages` + SPA fallback copy); `scripts/copy-spa-fallback.mjs` copies `dist/index.html` to `dist/404.html` so direct visits/refreshes on `/rss-react/cart` boot the app instead of a GitHub 404; `src/App.tsx` passes `basename` derived from `import.meta.env.BASE_URL` to `BrowserRouter`. The student added the Feature 6 rationale text to `README.md` under "Implementation notes (Task 3)" (assistant inserted it verbatim and format-checked). Also added a themed `public/favicon.svg` (cart glyph on the accent background) linked from `index.html` via `%BASE_URL%` so it resolves under both the root and the Pages subpath builds. Verified: `pnpm build:pages` emits `/rss-react/assets/...` URLs and `dist/404.html`; default `pnpm build`, `pnpm e2e` (7 passed), `pnpm test` (39 passed), lint/format and `verify:harness` all clean.
- **Options considered:** GitHub Pages with mode-scoped `base` + `basename` + `404.html` SPA fallback vs Vercel (root domain, automatic SPA fallback) vs permanent `base` (would disturb local preview/E2E paths).
- **Decision & justification:** GitHub Pages — in the student's words, they deployed the previous task "просто на github" and asked to set `base` here, asking whether an SPA fallback can exist; mode-scoped base keeps local/E2E behavior unchanged while serving correctly from the project subpath.
- **Concepts explained:** Project Pages subpath vs Vite `base`; `BrowserRouter` `basename` must match `base`; the `404.html` SPA-fallback trick for static hosts without rewrite rules.
- **TODO:** Commit deploy configuration; push triggers the student's multi-module Pages workflow automatically (CI success → build with `--base=/rss-react/state-management/` → publish to `site/state-management/`). Verified live: `https://azizshik.github.io/rss-react/state-management/` responds with the app (the repository root URL intentionally has no index in this layout). Note: the root `404.html` in his workflow belongs to the `routing` module, so a hard refresh on a deep `/cart` URL may serve that fallback — in-app navigation and the module root URL (the link for the PR) work correctly. Then open PR into `state-management` with the live link and Score checklist.
