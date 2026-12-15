import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import CatalogControls from '../components/CatalogControls.jsx';
import ProductList from '../components/ProductList.jsx';
import ProductSkeleton from '../components/ProductSkeleton.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { getVisibleProducts, paginate, pluralizeProducts } from '../utils/productUtils.js';

const PAGE_SIZE = 6;

const DEFAULT_FILTERS = { query: '', category: 'all', sort: 'default', onlyAvailable: false };

// Состояние каталога <-> параметры адресной строки: /catalog?q=rtx&category=middle&sort=price-asc&page=2
function readStateFromParams(params) {
  return {
    filters: {
      query: params.get('q') ?? DEFAULT_FILTERS.query,
      category: params.get('category') ?? DEFAULT_FILTERS.category,
      sort: params.get('sort') ?? DEFAULT_FILTERS.sort,
      onlyAvailable: params.get('available') === '1',
    },
    page: Number(params.get('page')) || 1,
  };
}

function buildParams(filters, page, currentParams) {
  const params = new URLSearchParams();

  if (filters.query) params.set('q', filters.query);
  if (filters.category !== 'all') params.set('category', filters.category);
  if (filters.sort !== 'default') params.set('sort', filters.sort);
  if (filters.onlyAvailable) params.set('available', '1');
  if (page > 1) params.set('page', String(page));

  // служебный параметр режима проверки ошибок API сохраняем
  if (currentParams.get('apiError')) params.set('apiError', currentParams.get('apiError'));

  return params;
}

/*
  Каталог товаров.

  Фильтры и номер страницы хранятся в useState (поля формы — controlled),
  а useEffect дублирует их в адресную строку. Поэтому фильтры
  не сбрасываются при переходе на товар и обратно (кнопка «Назад»),
  а ссылкой с выбранными фильтрами можно поделиться.
*/
function CatalogPage() {
  const { products, isLoading, error, reload } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState(() => readStateFromParams(searchParams).filters);
  const [page, setPage] = useState(() => readStateFromParams(searchParams).page);

  // Синхронизация state -> URL (replace: не засоряем историю браузера при вводе).
  useEffect(() => {
    const nextParams = buildParams(filters, page, searchParams);

    if (nextParams.toString() !== searchParams.toString()) {
      setSearchParams(nextParams, { replace: true });
    }
  }, [filters, page, searchParams, setSearchParams]);

  const visibleProducts = getVisibleProducts(products, filters);
  const { items, currentPage, totalPages } = paginate(visibleProducts, page, PAGE_SIZE);

  function handleFilterChange(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1); // при смене фильтра возвращаемся на первую страницу
  }

  function handleReset() {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }

  function handlePageChange(nextPage) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      <Breadcrumbs items={[{ label: 'Каталог' }]} />

      <section className="section">
        <h1>Каталог товаров</h1>
        <p>
          В каталоге представлены видеокарты учебного интернет-магазина. Используйте поиск, фильтр по категории и
          сортировку, чтобы найти нужную модель.
        </p>
      </section>

      <div className="catalog-layout">
        <CatalogControls filters={filters} onChange={handleFilterChange} onReset={handleReset} />

        <section className="catalog-products" aria-labelledby="catalog-list-title">
          <h2 id="catalog-list-title">Список товаров</h2>

          {isLoading && <ProductSkeleton count={PAGE_SIZE} />}

          {error && <ErrorMessage message={error} onRetry={reload} />}

          {!isLoading && !error && (
            <>
              <p className="catalog-count" aria-live="polite">
                Найдено: {visibleProducts.length} {pluralizeProducts(visibleProducts.length)}
              </p>

              {visibleProducts.length > 0 ? (
                <>
                  <ProductList products={items} />
                  <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
                </>
              ) : (
                <EmptyState
                  title={products.length === 0 ? 'Товары пока не добавлены.' : 'По вашему запросу ничего не найдено.'}
                  text="Попробуйте изменить запрос, выбрать другую категорию или сбросить фильтры."
                >
                  <button className="button button--primary" type="button" onClick={handleReset}>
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

export default CatalogPage;
