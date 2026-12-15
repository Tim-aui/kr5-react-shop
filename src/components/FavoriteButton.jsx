import { useShop } from '../hooks/useShop.js';

function FavoriteButton({ product, className = '' }) {
  const { isFavorite, toggleFavorite } = useShop();
  const isActive = isFavorite(product.id);

  return (
    <button
      className={`favorite-button ${isActive ? 'favorite-button--active' : ''} ${className}`.trim()}
      type="button"
      aria-pressed={isActive}
      aria-label={isActive ? `Убрать из избранного: ${product.title}` : `В избранное: ${product.title}`}
      title={isActive ? 'Убрать из избранного' : 'Добавить в избранное'}
      onClick={() => toggleFavorite(product.id)}
    >
      <span aria-hidden="true">{isActive ? '♥' : '♡'}</span>
    </button>
  );
}

export default FavoriteButton;
