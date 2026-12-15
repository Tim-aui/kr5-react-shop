// Заглушки карточек на время загрузки данных (skeleton-loader).
function ProductSkeleton({ count = 6 }) {
  return (
    <div className="products-grid" aria-busy="true" aria-label="Загрузка товаров">
      {Array.from({ length: count }, (_, index) => (
        <div className="product-card skeleton-card" key={index} aria-hidden="true">
          <div className="skeleton skeleton--image" />
          <div className="skeleton skeleton--line skeleton--short" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line skeleton--short" />
          <div className="skeleton skeleton--button" />
        </div>
      ))}
    </div>
  );
}

export default ProductSkeleton;
