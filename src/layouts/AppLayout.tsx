import { NavLink, Outlet } from 'react-router';

export function AppLayout() {
  return (
    <div>
      <header className="app-header">
        <nav className="app-nav">
          <NavLink to="/">Character Catalog</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
