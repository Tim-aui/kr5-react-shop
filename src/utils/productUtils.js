/*
  Чистые функции для работы с товарами: форматирование, поиск,
  фильтрация, сортировка, пагинация. Логика перенесена из catalog.js КР №4,
  но теперь функции не трогают DOM — они принимают массив и возвращают новый.
*/

export const CATEGORIES = [
  { id: 'top', label: 'Топовые', description: 'Флагманы для 4K и 1440p' },
  { id: 'middle', label: 'Средний сегмент', description: 'Оптимальный выбор для Full HD и 1440p' },
  { id: 'budget', label: 'Бюджетные', description: 'Для офиса, медиацентра и нетребовательных игр' },
];

export const SORT_OPTIONS = [
  { value: 'default', label: 'По умолчанию' },
  { value: 'price-asc', label: 'По цене: по возрастанию' },
  { value: 'price-desc', label: 'По цене: по убыванию' },
  { value: 'title-asc', label: 'По названию: А–Я' },
  { value: 'rating-desc', label: 'По рейтингу' },
];

export const BADGE_LABELS = {
  hit: 'Хит',
  new: 'Новинка',
  discount: 'Скидка',
};

export function formatPrice(price) {
  return `${price.toLocaleString('ru-RU')} руб.`;
}

export function getCategoryLabel(categoryId) {
  return CATEGORIES.find((category) => category.id === categoryId)?.label ?? 'Видеокарты';
}

export function isKnownCategory(categoryId) {
  return CATEGORIES.some((category) => category.id === categoryId);
}

export function searchProducts(products, query) {
  const normalized = query.trim().toLowerCase();

  if (normalized === '') {
    return products;
  }

  return products.filter((product) => product.title.toLowerCase().includes(normalized));
}

export function filterByCategory(products, category) {
  if (!category || category === 'all') {
    return products;
  }

  return products.filter((product) => product.category === category);
}

export function filterByAvailability(products, onlyAvailable) {
  return onlyAvailable ? products.filter((product) => product.isAvailable) : products;
}

// Сортируется копия массива — исходный массив не меняется.
export function sortProducts(products, sortType) {
  const sorted = [...products];

  switch (sortType) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'title-asc':
      return sorted.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    case 'rating-desc':
      return sorted.sort((a, b) => b.rating - a.rating);
    default:
      return sorted;
  }
}

export function getVisibleProducts(products, { query = '', category = 'all', sort = 'default', onlyAvailable = false }) {
  const found = searchProducts(products, query);
  const filtered = filterByAvailability(filterByCategory(found, category), onlyAvailable);
  return sortProducts(filtered, sort);
}

export function paginate(items, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    currentPage,
    totalPages,
  };
}

export function getSimilarProducts(products, product, limit = 3) {
  return products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, limit);
}

export function getImageUrl(image, size, format = 'webp') {
  return `${import.meta.env.BASE_URL}images/products/${image}-${size}.${format}`;
}

export function getSrcSet(product, format = 'webp') {
  return product.sizes.map((size) => `${getImageUrl(product.image, size, format)} ${size}w`).join(', ');
}

export function pluralizeProducts(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return 'товар';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'товара';
  return 'товаров';
}
