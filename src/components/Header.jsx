import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useShop } from '../hooks/useShop.js';
import ThemeToggle from './ThemeToggle.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Главная', end: true },
  { to: '/catalog', label: 'Каталог' },
  { to: '/order', label: 'Заявка' },
  { to: '/favorites', label: 'Избранное', counter: 'favorites' },
  { to: '/cart', label: 'Корзина', counter: 'cart' },
];

function getNavLinkClass({ isActive }) {
  return isActive ? 'site-nav__link site-nav__link--active' : 'site-nav__link';
}

/*
  Шапка сайта. Мобильное меню из КР №3–4 (main.js) переписано на state:
  isMenuOpen управляет классом site-nav--open и aria-expanded.
  NavLink сам подсвечивает активный раздел и ставит aria-current="page".
*/
function Header({ theme, onToggleTheme }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { cartCount, favoriteIds } = useShop();

  const counters = {
    cart: cartCount,
    favorites: favoriteIds.length,
  };

  // Меню закрывается при переходе по любой ссылке.
  const closeMenu = () => setIsMenuOpen(false);

  // Закрытие меню клавишей Escape.
  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="site-header__logo" to="/" onClick={closeMenu}>
          ПослеМайнинга
        </Link>

        <div className="site-header__tools">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          <button
            className="site-nav__toggle"
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="site-nav"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span className="site-nav__toggle-icon" aria-hidden="true" />
            <span className="site-nav__toggle-text">{isMenuOpen ? 'Закрыть' : 'Меню'}</span>
          </button>
        </div>

        <nav
          className={isMenuOpen ? 'site-nav site-nav--open' : 'site-nav'}
          id="site-nav"
          aria-label="Основная навигация"
        >
          <ul className="site-nav__list">
            {NAV_ITEMS.map((item) => {
              const count = item.counter ? counters[item.counter] : null;

              return (
                <li className="site-nav__item" key={item.to}>
                  <NavLink className={getNavLinkClass} to={item.to} end={item.end} onClick={closeMenu}>
                    {item.label}
                    {item.counter && (
                      <span
                        className={count > 0 ? 'cart-counter' : 'cart-counter cart-counter--empty'}
                        aria-label={`${item.label}: ${count}`}
                      >
                        {count}
                      </span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;
