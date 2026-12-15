import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import ProductImage from '../components/ProductImage.jsx';
import ProductList from '../components/ProductList.jsx';
import Rating from '../components/Rating.jsx';
import FavoriteButton from '../components/FavoriteButton.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useProduct, useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import { BADGE_LABELS, formatPrice, getCategoryLabel, getSimilarProducts } from '../utils/productUtils.js';

/*
  Страница товара: /catalog/:productId.
  useParams() достаёт productId из адреса, useProduct() загружает товар
  через API-слой. Три состояния: загрузка, ошибка, товар не найден.

  key={productId} пересоздаёт ProductDetails при переходе на другой товар
  (например, из блока «Похожие товары»), чтобы сбросить количество и сообщения.
*/
function ProductPage() {
  const { productId } = useParams();
  return <ProductDetails key={productId} productId={productId} />;
}

function ProductDetails({ productId }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { product, isLoading, error, reload } = useProduct(productId);
  const { products } = useProducts();
  const { addToCart, cartItems } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [cartMessage, setCartMessage] = useState('');

  if (isLoading) {
    return <Loader text="Загружаем товар..." />;
  }

  if (error) {
    return (
      <section className="section">
        <ErrorMessage message={error} onRetry={reload} />
      </section>
    );
  }

  if (!product) {
    return (
      <section className="section">
        <Breadcrumbs items={[{ label: 'Каталог', to: '/catalog' }, { label: 'Товар не найден' }]} />
        <EmptyState
          titleAs="h1"
          title="Товар не найден"
          text={`Товара с номером «${productId}» нет в каталоге. Возможно, он был удалён или ссылка набрана с ошибкой.`}
        >
          <Link className="button button--primary" to="/catalog">
            Вернуться в каталог
          </Link>
        </EmptyState>
      </section>
    );
  }

  const inCart = cartItems.find((item) => item.id === product.id)?.quantity ?? 0;
  const similarProducts = getSimilarProducts(products, product);

  // Если на страницу пришли по прямой ссылке, истории в SPA нет — ведём в каталог.
  function handleBack() {
    if (location.key === 'default') {
      navigate('/catalog');
    } else {
      navigate(-1);
    }
  }

  function handleAddToCart() {
    addToCart(product.id, quantity);
    setCartMessage(`Добавлено в корзину: ${quantity} шт.`);
    setQuantity(1);
  }

  const specs = [
    ['Категория', getCategoryLabel(product.category)],
    ['Графический чип', product.chip],
    ['Память', product.memory],
    ['Интерфейс', product.interface],
    ['Рейтинг', `${product.rating} из 5 (${product.reviews} отзывов)`],
    ['Наличие', product.isAvailable ? 'В наличии' : 'Нет в наличии'],
  ];

  return (
    <>
      <Breadcrumbs
        items={[
          { label: 'Каталог', to: '/catalog' },
          { label: getCategoryLabel(product.category), to: `/category/${product.category}` },
          { label: product.title },
        ]}
      />

      <section className="section">
        <button className="back-link" type="button" onClick={handleBack}>
          ← Назад
        </button>

        <h1>{product.title}</h1>

        <div className="product-layout">
          <div className="product-photo">
            {product.badge && (
              <span className={`product-card__badge product-card__badge--${product.badge}`}>
                {BADGE_LABELS[product.badge]}
              </span>
            )}
            <ProductImage
              product={product}
              className="product-photo__image"
              sizes="(min-width: 768px) 520px, calc(100vw - 32px)"
              priority
            />
          </div>

          <div className="product-details">
            <p className="product-card__category">
              <Link to={`/category/${product.category}`}>{getCategoryLabel(product.category)}</Link>
            </p>
            <Rating value={product.rating} reviews={product.reviews} />

            <p className="product-details__price">{formatPrice(product.price)}</p>

            <p className={product.isAvailable ? 'product-card__stock' : 'product-card__stock product-card__stock--out'}>
              {product.isAvailable ? 'В наличии' : 'Нет в наличии'}
              {inCart > 0 && <span className="product-details__in-cart"> · уже в корзине: {inCart} шт.</span>}
            </p>

            <p>{product.fullDescription}</p>

            <div className="table-wrapper" role="region" aria-labelledby="spec-caption" tabIndex={0}>
              <table className="product-table">
                <caption id="spec-caption">Характеристики товара</caption>
                <tbody>
                  {specs.map(([name, value]) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      <td>{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {product.isAvailable && (
              <div className="quantity-picker">
                <span className="order-form__label" id="quantity-label">
                  Количество
                </span>
                <div className="cart-item__controls" role="group" aria-labelledby="quantity-label">
                  <button
                    className="button button--secondary cart-item__quantity-button"
                    type="button"
                    aria-label="Уменьшить количество"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => q - 1)}
                  >
                    −
                  </button>
                  <span className="cart-item__quantity" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    className="button button--secondary cart-item__quantity-button"
                    type="button"
                    aria-label="Увеличить количество"
                    disabled={quantity >= 10}
                    onClick={() => setQuantity((q) => q + 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <div className="product-details__actions">
              <button
                className="button button--primary"
                type="button"
                disabled={!product.isAvailable}
                onClick={handleAddToCart}
              >
                {product.isAvailable ? 'В корзину' : 'Нет в наличии'}
              </button>
              <Link className="button button--secondary" to={`/order?product=${product.id}`}>
                Оформить заявку
              </Link>
              <FavoriteButton product={product} />
            </div>

            <p className="form-message form-message--success" role="status">
              {cartMessage}
            </p>
            {cartMessage && (
              <p>
                <Link to="/cart">Перейти в корзину →</Link>
              </p>
            )}

            <p>
              <Link to="/catalog">← Вернуться в каталог</Link>
            </p>
          </div>
        </div>
      </section>

      {similarProducts.length > 0 && (
        <section className="section" aria-labelledby="similar-title">
          <h2 id="similar-title">Похожие товары</h2>
          <ProductList products={similarProducts} />
        </section>
      )}
    </>
  );
}

export default ProductPage;
