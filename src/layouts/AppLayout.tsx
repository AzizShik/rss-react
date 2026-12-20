import { NavLink, Outlet } from 'react-router';

export function AppLayout() {
  return (
    <div>
      <header>
        <nav>
          <NavLink to="/">Character Catalog</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
