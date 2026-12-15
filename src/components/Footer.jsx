import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner site-footer__grid">
        <div>
          <p>&copy; 2026 Учебный проект «ПослеМайнинга».</p>
          <p>Дисциплина: Фронтенд и бэкенд разработка. КР №5 — SPA на React.</p>
        </div>
        <ul className="site-footer__links">
          <li><Link to="/catalog">Каталог</Link></li>
          <li><Link to="/order">Оформить заявку</Link></li>
          <li><Link to="/cart">Корзина</Link></li>
        </ul>
      </div>
    </footer>
  );
}

export default Footer;
