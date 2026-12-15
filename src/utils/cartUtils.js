/*
  Расчёты корзины: количество, сумма, скидка по промокоду.
  Промокоды те же, что в КР №4.
*/

export const PROMO_CODES = {
  STUDENT10: 10,
  MINING20: 20,
};

// Бесплатная доставка от этой суммы, иначе фиксированная стоимость.
export const FREE_DELIVERY_FROM = 50000;
export const DELIVERY_PRICE = 990;

export function getPromoPercent(code) {
  return PROMO_CODES[code?.trim().toUpperCase()] ?? 0;
}

// Соединяет позиции корзины { id, quantity } с данными товаров.
// Товары, которых больше нет в каталоге, пропускаются.
export function getCartProducts(cartItems, products) {
  return cartItems
    .map((item) => {
      const product = products.find((p) => p.id === item.id);
      return product ? { ...product, quantity: item.quantity } : null;
    })
    .filter(Boolean);
}

export function getCartCount(cartItems) {
  return cartItems.reduce((count, item) => count + item.quantity, 0);
}

export function calculateTotals(cartProducts, promoCode) {
  const subtotal = cartProducts.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const percent = getPromoPercent(promoCode);
  const discount = Math.round((subtotal * percent) / 100);
  const afterDiscount = subtotal - discount;
  const delivery = subtotal === 0 || afterDiscount >= FREE_DELIVERY_FROM ? 0 : DELIVERY_PRICE;

  return {
    count: getCartCount(cartProducts),
    subtotal,
    percent,
    discount,
    delivery,
    total: afterDiscount + delivery,
    leftForFreeDelivery: Math.max(0, FREE_DELIVERY_FROM - afterDiscount),
  };
}
