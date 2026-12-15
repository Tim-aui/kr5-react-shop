import ProductCard from './ProductCard.jsx';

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
