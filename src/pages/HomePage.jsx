import { Link } from 'react-router-dom';
import ProductList from '../components/ProductList.jsx';
import ProductSkeleton from '../components/ProductSkeleton.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { CATEGORIES } from '../utils/productUtils.js';

const BASE = import.meta.env.BASE_URL;

const ADVANTAGES = [
  'Проверка каждой видеокарты перед продажей',
  'Гарантия 6 месяцев на все товары',
  'Доставка по Москве за 1 день',
  'Помощь в подборе под ваш блок питания',
];

function HomePage() {
  const { products, isLoading, error, reload } = useProducts();

  // Популярные товары — товары с бейджем «Хит», «Новинка» или «Скидка».
  const popularProducts = products.filter((product) => product.badge).slice(0, 3);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__content">
          <h1 className="hero__title" id="hero-title">
            Видеокарты для игр и работы
          </h1>
          <p className="hero__text">
            Учебный интернет-магазин «ПослеМайнинга»: от бюджетных карт для офиса до флагманов для игр в 4K.
            Теперь это SPA на React — страницы открываются без перезагрузки.
          </p>
          <div className="hero__actions">
            <Link className="button button--primary" to="/catalog">
              Перейти в каталог
            </Link>
            <Link className="button button--secondary" to="/order">
              Оставить заявку
            </Link>
          </div>
        </div>

        <picture className="hero__media">
          <source
            media="(min-width: 768px)"
            type="image/avif"
            srcSet={`${BASE}images/hero-wide-960.avif 960w, ${BASE}images/hero-wide-1600.avif 1600w`}
            sizes="(min-width: 1024px) 520px, calc(100vw - 112px)"
          />
          <source
            media="(min-width: 768px)"
            type="image/webp"
            srcSet={`${BASE}images/hero-wide-960.webp 960w, ${BASE}images/hero-wide-1600.webp 1600w`}
            sizes="(min-width: 1024px) 520px, calc(100vw - 112px)"
          />
          <source
            type="image/avif"
            srcSet={`${BASE}images/hero-mobile-480.avif 480w, ${BASE}images/hero-mobile-800.avif 800w`}
            sizes="calc(100vw - 64px)"
          />
          <img
            className="hero__image"
            src={`${BASE}images/hero-mobile-800.webp`}
            srcSet={`${BASE}images/hero-mobile-480.webp 480w, ${BASE}images/hero-mobile-800.webp 800w`}
            sizes="calc(100vw - 64px)"
            alt="Видеокарта с системой охлаждения из нескольких вентиляторов"
            width="800"
            height="800"
            fetchPriority="high"
          />
        </picture>
      </section>

      <section className="section" aria-labelledby="advantages-title">
        <h2 id="advantages-title">Преимущества магазина</h2>
        <ul className="advantages-list">
          {ADVANTAGES.map((text) => (
            <li className="advantages-list__item" key={text}>
              {text}
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="categories-title">
        <h2 id="categories-title">Категории</h2>
        <ul className="category-list">
          {CATEGORIES.map((category) => (
            <li key={category.id}>
              <Link className="category-card" to={`/category/${category.id}`}>
                <span className="category-card__title">{category.label}</span>
                <span className="category-card__text">{category.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="popular-title">
        <div className="section__header">
          <h2 id="popular-title">Популярные товары</h2>
          <Link to="/catalog">Весь каталог →</Link>
        </div>

        {isLoading && <ProductSkeleton count={3} />}
        {error && <ErrorMessage message={error} onRetry={reload} />}
        {!isLoading && !error && <ProductList products={popularProducts} />}
      </section>

      <aside className="aside-info" aria-labelledby="aside-title">
        <h2 id="aside-title">Информация для студентов</h2>
        <p>
          Контрольная работа №5: интернет-магазин из КР №1–4 переведён в SPA на React + Vite. Данные загружаются
          через API-слой из products.json, маршрутизация — React Router.
        </p>
      </aside>
    </>
  );
}

export default HomePage;
