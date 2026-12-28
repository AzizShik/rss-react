import { NavLink } from 'react-router';
import { useTheme } from '../theme/ThemeContext';
import { useAppSelector } from '../store/hooks';
import { selectItemCount } from '../store/selectors';

export function Header() {
  const itemCount = useAppSelector(selectItemCount);
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <span className="app-header__logo">Mini-shop</span>
        <nav className="app-header__nav">
          <NavLink className="app-header__link" to="/">
            Products
          </NavLink>
          <NavLink className="app-header__link" to="/cart">
            Cart {itemCount > 0 && <span className="app-header__badge">{itemCount}</span>}
          </NavLink>
        </nav>
        <button
          className="app-header__theme-toggle"
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        >
          {theme === 'light' ? 'Dark' : 'Light'}
        </button>
      </div>
    </header>
  );
}
