import { useCallback, useMemo } from 'react';
import { ShopContext } from './ShopContext.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { getCartCount, getPromoPercent } from '../utils/cartUtils.js';

export function ShopProvider({ children }) {
  const [cartItems, setCartItems] = useLocalStorage('kr5-cart', []);
  const [promoCode, setPromoCode] = useLocalStorage('kr5-promo', '');
  const [favoriteIds, setFavoriteIds] = useLocalStorage('kr5-favorites', []);

  const addToCart = useCallback(
    (productId, quantity = 1) => {
      setCartItems((items) => {
        const existing = items.find((item) => item.id === productId);

        if (existing) {
          return items.map((item) =>
            item.id === productId ? { ...item, quantity: item.quantity + quantity } : item,
          );
        }

        return [...items, { id: productId, quantity }];
      });
    },
    [setCartItems],
  );

  const changeQuantity = useCallback(
    (productId, delta) => {
      setCartItems((items) =>
        items
          .map((item) => (item.id === productId ? { ...item, quantity: item.quantity + delta } : item))
          .filter((item) => item.quantity > 0),
      );
    },
    [setCartItems],
  );

  const removeFromCart = useCallback(
    (productId) => setCartItems((items) => items.filter((item) => item.id !== productId)),
    [setCartItems],
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
    setPromoCode('');
  }, [setCartItems, setPromoCode]);

  const applyPromo = useCallback(
    (code) => {
      const normalized = code.trim().toUpperCase();

      if (getPromoPercent(normalized) > 0) {
        setPromoCode(normalized);
        return true;
      }

      setPromoCode('');
      return false;
    },
    [setPromoCode],
  );

  const toggleFavorite = useCallback(
    (productId) => {
      setFavoriteIds((ids) =>
        ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId],
      );
    },
    [setFavoriteIds],
  );

  const value = useMemo(
    () => ({
      cartItems,
      cartCount: getCartCount(cartItems),
      isInCart: (productId) => cartItems.some((item) => item.id === productId),
      addToCart,
      changeQuantity,
      removeFromCart,
      clearCart,
      promoCode,
      applyPromo,
      resetPromo: () => setPromoCode(''),
      favoriteIds,
      isFavorite: (productId) => favoriteIds.includes(productId),
      toggleFavorite,
    }),
    [cartItems, promoCode, favoriteIds, addToCart, changeQuantity, removeFromCart, clearCart, applyPromo, toggleFavorite, setPromoCode],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
