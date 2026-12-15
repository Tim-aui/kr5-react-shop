import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import ProductList from '../components/ProductList.jsx';
import ProductSkeleton from '../components/ProductSkeleton.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';

// Избранное: id товаров хранятся в контексте и localStorage.
function FavoritesPage() {
  const { products, isLoading, error, reload } = useProducts();
  const { favoriteIds } = useShop();

  const favoriteProducts = products.filter((product) => favoriteIds.includes(product.id));

  let content;

  if (favoriteIds.length === 0) {
    content = (
      <EmptyState title="В избранном пока пусто." text="Нажмите ♡ на карточке товара, чтобы сохранить его здесь.">
        <Link className="button button--primary" to="/catalog">
          Перейти в каталог
        </Link>
      </EmptyState>
    );
  } else if (isLoading) {
    content = <ProductSkeleton count={Math.min(favoriteIds.length, 3)} />;
  } else if (error) {
    content = <ErrorMessage message={error} onRetry={reload} />;
  } else {
    content = <ProductList products={favoriteProducts} />;
  }

  return (
    <>
      <Breadcrumbs items={[{ label: 'Избранное' }]} />
      <section className="section">
        <h1>Избранное</h1>
        {content}
      </section>
    </>
  );
}

export default FavoritesPage;
