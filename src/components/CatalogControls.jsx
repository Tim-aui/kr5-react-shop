import { useEffect, useState } from 'react';
import { CATEGORIES, SORT_OPTIONS } from '../utils/productUtils.js';

const desktopQuery = '(min-width: 1024px)';

/*
  Панель поиска, фильтрации и сортировки.
  Компонент «глупый»: значения приходят через props (filters),
  а изменения передаются наверх через onChange — состояние хранит CatalogPage.
  Все поля controlled: value берётся из state, onChange обновляет state.

  Как и в КР №4, на телефонах панель по умолчанию свёрнута,
  а на desktop всегда раскрыта.
*/
function CatalogControls({ filters, onChange, onReset, hideCategory = false }) {
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(desktopQuery).matches);
  const [isOpen, setIsOpen] = useState(isDesktop);

  useEffect(() => {
    const media = window.matchMedia(desktopQuery);

    function handleChange() {
      setIsDesktop(media.matches);
      setIsOpen(media.matches);
    }

    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    onChange(name, type === 'checkbox' ? checked : value);
  }

  function handleSummaryClick(event) {
    event.preventDefault();

    if (!isDesktop) {
      setIsOpen((open) => !open);
    }
  }

  return (
    <details className="catalog-filters" open={isOpen}>
      <summary className="catalog-filters__summary" onClick={handleSummaryClick}>
        <h2 className="catalog-filters__title">Поиск и фильтры</h2>
      </summary>

      <div className="catalog-filters__body">
        <form className="filters-form" role="search" onSubmit={(event) => event.preventDefault()}>
          <div className="filters-form__field">
            <label className="filters-form__label" htmlFor="search-input">
              Поиск по названию
            </label>
            <input
              className="filters-form__control"
              id="search-input"
              name="query"
              type="search"
              placeholder="Например, RTX 5060"
              autoComplete="off"
              value={filters.query}
              onChange={handleChange}
            />
          </div>

          {!hideCategory && (
            <div className="filters-form__field">
              <label className="filters-form__label" htmlFor="category-select">
                Категория
              </label>
              <select
                className="filters-form__control"
                id="category-select"
                name="category"
                value={filters.category}
                onChange={handleChange}
              >
                <option value="all">Все категории</option>
                {CATEGORIES.map((category) => (
                  <option value={category.id} key={category.id}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="filters-form__field">
            <label className="filters-form__label" htmlFor="sort-select">
              Сортировка
            </label>
            <select
              className="filters-form__control"
              id="sort-select"
              name="sort"
              value={filters.sort}
              onChange={handleChange}
            >
              {SORT_OPTIONS.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <label className="order-form__checkbox filters-form__checkbox" htmlFor="available-checkbox">
            <input
              id="available-checkbox"
              name="onlyAvailable"
              type="checkbox"
              checked={filters.onlyAvailable}
              onChange={handleChange}
            />
            Только в наличии
          </label>

          <button className="button button--secondary" type="button" onClick={onReset}>
            Сбросить фильтры
          </button>
        </form>
      </div>
    </details>
  );
}

export default CatalogControls;
