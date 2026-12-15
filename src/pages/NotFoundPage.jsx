import { Link, useLocation } from 'react-router-dom';

// Страница 404 — маршрут path="*" в App.jsx ловит все неизвестные адреса.
function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <p className="not-found__code" aria-hidden="true">
        404
      </p>
      <h1 id="not-found-title">Страница не найдена</h1>
      <p>
        Адреса <code>{pathname}</code> нет на сайте. Проверьте ссылку или перейдите в один из разделов.
      </p>
      <div className="success__actions">
        <Link className="button button--primary" to="/">
          На главную
        </Link>
        <Link className="button button--secondary" to="/catalog">
          В каталог
        </Link>
      </div>
    </section>
  );
}

export default NotFoundPage;
