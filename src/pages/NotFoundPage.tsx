import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="not-found-page">
      <h1>404 — Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/">Back to the catalog</Link>
    </section>
  );
}
