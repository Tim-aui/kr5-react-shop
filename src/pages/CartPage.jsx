import { useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import { FREE_DELIVERY_FROM, PROMO_CODES, calculateTotals, getCartProducts } from '../utils/cartUtils.js';
import { formatPrice, getImageUrl } from '../utils/productUtils.js';

/*
  Корзина. В state контекста хранятся только { id, quantity },
  данные товаров (название, цена, картинка) подставляются из API.
  Сумма, скидка и доставка считаются в calculateTotals() через reduce.
*/
function CartPage() {
  const { products, isLoading, error, reload } = useProducts();
  const { cartItems, changeQuantity, removeFromCart, clearCart, promoCode, applyPromo, resetPromo } = useShop();
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoMessage, setPromoMessage] = useState(
    promoCode ? { type: 'success', text: `Промокод ${promoCode} применён.` } : null,
  );

  const cartProducts = getCartProducts(cartItems, products);
  const totals = calculateTotals(cartProducts, promoCode);

  function handlePromoSubmit(event) {
    event.preventDefault();
    const code = promoInput.trim().toUpperCase();

    if (code === '') {
      setPromoMessage({ type: 'error', text: 'Введите промокод.' });
      return;
    }

    if (applyPromo(code)) {
      setPromoMessage({ type: 'success', text: `Промокод ${code} применён: скидка ${PROMO_CODES[code]}%.` });
    } else {
      setPromoMessage({ type: 'error', text: 'Промокод не найден.' });
    }
  }

  function handlePromoReset() {
    resetPromo();
    setPromoInput('');
    setPromoMessage(null);
  }

  let content;

  if (cartItems.length === 0) {
    content = (
      <EmptyState title="Корзина пуста." text="Добавьте товары из каталога, чтобы оформить заявку.">
        <Link className="button button--primary" to="/catalog">
          Перейти в каталог
        </Link>
      </EmptyState>
    );
  } else if (isLoading) {
    content = <Loader text="Загружаем корзину..." />;
  } else if (error) {
    content = <ErrorMessage message={error} onRetry={reload} />;
  } else {
    content = (
      <div className="cart-layout">
        <ul className="cart-list">
          {cartProducts.map((item) => (
            <li className="cart-item" key={item.id}>
              <img
                className="cart-item__image"
                src={getImageUrl(item.image, 320)}
                alt={item.title}
                width="320"
                height="240"
              />

              <div className="cart-item__info">
                <Link className="cart-item__title" to={`/catalog/${item.id}`}>
                  {item.title}
                </Link>
                <p className="cart-item__price">{formatPrice(item.price)} за шт.</p>
              </div>

              <div className="cart-item__controls">
                <button
                  className="button button--secondary cart-item__quantity-button"
                  type="button"
                  aria-label={`Уменьшить количество: ${item.title}`}
                  onClick={() => changeQuantity(item.id, -1)}
                >
                  −
                </button>
                <span className="cart-item__quantity">{item.quantity}</span>
                <button
                  className="button button--secondary cart-item__quantity-button"
                  type="button"
                  aria-label={`Увеличить количество: ${item.title}`}
                  onClick={() => changeQuantity(item.id, 1)}
                >
                  +
                </button>
              </div>

              <p className="cart-item__sum">{formatPrice(item.price * item.quantity)}</p>

              <button
                className="button button--secondary cart-item__remove"
                type="button"
                aria-label={`Удалить из корзины: ${item.title}`}
                onClick={() => removeFromCart(item.id)}
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>

        <div className="cart-summary">
          <h2 className="cart-summary__title">Итог заказа</h2>

          <form className="promo-form" noValidate onSubmit={handlePromoSubmit}>
            <label className="order-form__label" htmlFor="promo-input">
              Промокод
            </label>
            <div className="promo-form__row">
              <input
                className="order-form__input"
                id="promo-input"
                type="text"
                autoComplete="off"
                aria-describedby="promo-hint"
                value={promoInput}
                onChange={(event) => setPromoInput(event.target.value)}
              />
              <button className="button button--secondary" type="submit">
                Применить
              </button>
            </div>
            <small className="order-form__hint" id="promo-hint">
              Учебные промокоды: {Object.keys(PROMO_CODES).join(', ')}
            </small>
            {promoMessage && (
              <p className={`form-message form-message--${promoMessage.type}`} role="status">
                {promoMessage.text}
              </p>
            )}
            {promoCode && (
              <button className="link-button" type="button" onClick={handlePromoReset}>
                Отменить промокод
              </button>
            )}
          </form>

          <dl className="cart-summary__list">
            <div className="cart-summary__row">
              <dt>Товаров</dt>
              <dd>{totals.count} шт.</dd>
            </div>
            <div className="cart-summary__row">
              <dt>Сумма</dt>
              <dd>{formatPrice(totals.subtotal)}</dd>
            </div>
            <div className="cart-summary__row">
              <dt>Скидка{totals.percent > 0 ? ` (${totals.percent}%)` : ''}</dt>
              <dd>{totals.discount > 0 ? `−${formatPrice(totals.discount)}` : formatPrice(0)}</dd>
            </div>
            <div className="cart-summary__row">
              <dt>Доставка</dt>
              <dd>{totals.delivery === 0 ? 'Бесплатно' : formatPrice(totals.delivery)}</dd>
            </div>
            <div className="cart-summary__row cart-summary__row--total">
              <dt>Итого</dt>
              <dd>{formatPrice(totals.total)}</dd>
            </div>
          </dl>

          {totals.leftForFreeDelivery > 0 && (
            <p className="order-form__hint cart-summary__delivery">
              До бесплатной доставки (от {formatPrice(FREE_DELIVERY_FROM)}) осталось{' '}
              {formatPrice(totals.leftForFreeDelivery)}.
            </p>
          )}

          <div className="cart-summary__actions">
            <Link className="button button--primary" to="/order?topic=cart">
              Оформить заявку
            </Link>
            <button className="button button--secondary" type="button" onClick={clearCart}>
              Очистить корзину
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Breadcrumbs items={[{ label: 'Корзина' }]} />
      <section className="section">
        <h1>Корзина</h1>
        {content}
      </section>
    </>
  );
}

export default CartPage;
