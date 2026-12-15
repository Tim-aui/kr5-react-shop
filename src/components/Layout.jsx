import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ScrollUpButton from './ScrollUpButton.jsx';
import { useTheme } from '../hooks/useTheme.js';

function Layout() {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        Перейти к основному содержимому
      </a>
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <main id="main" tabIndex={-1} ref={mainRef}>
        <Outlet />
      </main>
      <Footer />
      <ScrollUpButton />
    </>
  );
}

export default Layout;
