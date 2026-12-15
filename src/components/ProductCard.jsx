import { Link } from 'react-router-dom';
import ProductImage from './ProductImage.jsx';
import Rating from './Rating.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import AddToCartButton from './AddToCartButton.jsx';
import { BADGE_LABELS, formatPrice, getCategoryLabel } from '../utils/productUtils.js';

/*
  Карточка товара. Получает товар через props и только отображает его.
  Аналог функции createProductCard() из catalog.js КР №4, но вместо
  createElement/append используется JSX.
*/
function ProductCard({ product }) {
  const classNames = ['product-card'];

  if (product.badge === 'hit') classNames.push('product-card--featured');
  if (product.badge === 'discount') classNames.push('product-card--discount');
  if (!product.isAvailable) classNames.push('product-card--unavailable');

  return (
    <article className={classNames.join(' ')}>
      <Link to={`/catalog/${product.id}`} tabIndex={-1} aria-hidden="true">
        <ProductImage
          product={product}
          className="product-card__image"
          sizes="(min-width: 1024px) 340px, (min-width: 600px) calc(50vw - 70px), calc(100vw - 66px)"
        />
      </Link>

      {product.badge && (
        <span className={`product-card__badge product-card__badge--${product.badge}`}>
          {BADGE_LABELS[product.badge]}
        </span>
      )}

      <FavoriteButton product={product} className="product-card__favorite" />

      <p className="product-card__category">{getCategoryLabel(product.category)}</p>

      <h3 className="product-card__title">
        <Link className="product-card__link" to={`/catalog/${product.id}`}>
          {product.title}
        </Link>
      </h3>

      <Rating value={product.rating} />

      <p className="product-card__description">{product.description}</p>

      <p className={product.isAvailable ? 'product-card__stock' : 'product-card__stock product-card__stock--out'}>
        {product.isAvailable ? 'В наличии' : 'Нет в наличии'}
      </p>

      <p className="product-card__price">{formatPrice(product.price)}</p>

      <div className="product-card__actions">
        <Link className="button button--secondary" to={`/catalog/${product.id}`}>
          Подробнее<span className="visually-hidden"> о товаре {product.title}</span>
        </Link>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}

export default ProductCard;
