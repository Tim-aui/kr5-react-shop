import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import CatalogControls from '../components/CatalogControls.jsx';
import ProductList from '../components/ProductList.jsx';
import ProductSkeleton from '../components/ProductSkeleton.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { CATEGORIES, getVisibleProducts, pluralizeProducts } from '../utils/productUtils.js';

const INITIAL_FILTERS = { query: '', sort: 'default', onlyAvailable: false };

/*
  Страница категории: /category/:categoryId.
  Категория берётся из параметра маршрута (useParams),
  поиск и сортировка внутри категории хранятся в useState.
*/
function CategoryPage() {
  const { categoryId } = useParams();
  const { products, isLoading, error, reload } = useProducts();
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const category = CATEGORIES.find((item) => item.id === categoryId);

  if (!category) {
    return (
      <section className="section">
        <Breadcrumbs items={[{ label: 'Каталог', to: '/catalog' }, { label: 'Категория не найдена' }]} />
        <EmptyState titleAs="h1" title="Категория не найдена" text={`Категории «${categoryId}» нет в магазине.`}>
          <Link className="button button--primary" to="/catalog">
            Перейти в каталог
          </Link>
        </EmptyState>
      </section>
    );
  }

  const visibleProducts = getVisibleProducts(products, { ...filters, category: category.id });

  return (
    <>
      <Breadcrumbs items={[{ label: 'Каталог', to: '/catalog' }, { label: category.label }]} />

      <section className="section">
        <h1>{category.label}</h1>
        <p>{category.description}.</p>
        <ul className="category-tabs">
          {CATEGORIES.map((item) => (
            <li key={item.id}>
              <Link
                className={item.id === category.id ? 'button button--primary' : 'button button--secondary'}
                to={`/category/${item.id}`}
                aria-current={item.id === category.id ? 'page' : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="catalog-layout">
        <CatalogControls
          filters={filters}
          hideCategory
          onChange={(name, value) => setFilters((current) => ({ ...current, [name]: value }))}
          onReset={() => setFilters(INITIAL_FILTERS)}
        />

        <section className="catalog-products" aria-labelledby="category-list-title">
          <h2 id="category-list-title">Товары категории</h2>

          {isLoading && <ProductSkeleton count={3} />}
          {error && <ErrorMessage message={error} onRetry={reload} />}

          {!isLoading && !error && (
            <>
              <p className="catalog-count" aria-live="polite">
                Найдено: {visibleProducts.length} {pluralizeProducts(visibleProducts.length)}
              </p>
              {visibleProducts.length > 0 ? (
                <ProductList products={visibleProducts} />
              ) : (
                <EmptyState title="Ничего не найдено." text="Измените запрос или сбросьте фильтры.">
                  <button className="button button--primary" type="button" onClick={() => setFilters(INITIAL_FILTERS)}>
                    Сбросить фильтры
                  </button>
                </EmptyState>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}

export default CategoryPage;
