import ProductCard from './ProductCard.jsx';

// Список карточек. key={product.id} — уникальный id из данных, а не индекс массива.
function ProductList({ products }) {
  return (
    <div className="products-grid">
      {products.map((product) => (
        <ProductCard product={product} key={product.id} />
      ))}
    </div>
  );
}

export default ProductList;
