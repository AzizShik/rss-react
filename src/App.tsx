import { Route, Routes } from 'react-router';
import { AppLayout } from './layouts/AppLayout.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';

function HomePage() {
  return (
    <section>
      <h1>Character Catalog</h1>
      <p>The paginated catalog will appear here.</p>
    </section>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
