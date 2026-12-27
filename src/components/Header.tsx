import { NavLink } from 'react-router';
import { useTheme } from '../theme/ThemeContext';
import { useAppSelector } from '../store/hooks';
import { selectItemCount } from '../store/selectors';

export function Header() {
  const itemCount = useAppSelector(selectItemCount);
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="app-header">
      <span>Mini-shop</span>
      <nav>
        <NavLink to="/">Products</NavLink>
        <NavLink to="/cart">
          Cart {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
        </NavLink>
      </nav>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      >
        {theme === 'light' ? 'Dark' : 'Light'}
      </button>
    </header>
  );
}
