import { Route, Routes } from 'react-router';
import { AppLayout } from './layouts/AppLayout.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { CatalogPage } from './pages/CatalogPage.tsx';
import { CharacterDetailPage } from './pages/CharacterDetailPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<CatalogPage />}>
          <Route index />
          <Route path="characters/:id" element={<CharacterDetailPage />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
