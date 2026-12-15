import { Link } from 'react-router-dom';

/*
  Хлебные крошки. items — массив { label, to }; у последнего элемента
  to не указывается — это текущая страница.
*/
function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      <Link className="breadcrumbs__link" to="/">
        Главная
      </Link>
      {items.map((item) =>
        item.to ? (
          <Link className="breadcrumbs__link" to={item.to} key={item.label}>
            {item.label}
          </Link>
        ) : (
          <span className="breadcrumbs__current" aria-current="page" key={item.label}>
            {item.label}
          </span>
        ),
      )}
    </nav>
  );
}

export default Breadcrumbs;
