import { useEffect, useState } from 'react';
import { useShop } from '../hooks/useShop.js';

/*
  Кнопка «В корзину». После нажатия на 1,5 секунды показывает
  «Добавлено» (как в КР №4). У товаров не в наличии кнопка заблокирована.
*/
function AddToCartButton({ product, className = '' }) {
  const { addToCart } = useShop();
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    if (!isAdded) {
      return undefined;
    }

    const timer = setTimeout(() => setIsAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [isAdded]);

  if (!product.isAvailable) {
    return (
      <button className={`button button--primary ${className}`} type="button" disabled>
        Нет в наличии
      </button>
    );
  }

  return (
    <button
      className={`button button--primary ${isAdded ? 'add-to-cart--added' : ''} ${className}`}
      type="button"
      aria-label={`В корзину: ${product.title}`}
      onClick={() => {
        addToCart(product.id);
        setIsAdded(true);
      }}
    >
      {isAdded ? 'Добавлено ✓' : 'В корзину'}
    </button>
  );
}

export default AddToCartButton;
