import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import FormField from '../components/FormField.jsx';
import { submitOrder } from '../api/ordersApi.js';
import { useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import { readStorage, removeStorage, writeStorage } from '../utils/storage.js';
import { calculateTotals, getCartProducts } from '../utils/cartUtils.js';
import { formatPrice } from '../utils/productUtils.js';
import {
  COMMENT_MAX_LENGTH,
  INITIAL_ORDER_VALUES,
  TOPICS,
  formatPhone,
  validateField,
  validateOrderForm,
} from '../utils/formValidation.js';

const DRAFT_KEY = 'kr5-order-draft';

/*
  Начальные значения формы:
  1) черновик из localStorage (если пользователь уже начинал заполнять);
  2) параметры адреса: /order?product=3 — со страницы товара,
     /order?topic=cart — из корзины.
*/
function getInitialValues(searchParams) {
  const draft = readStorage(DRAFT_KEY, {});
  const values = { ...INITIAL_ORDER_VALUES, ...draft, agreement: false };

  const product = searchParams.get('product');
  const topic = searchParams.get('topic');

  if (product) {
    values.product = product;
    values.topic = 'product';
  }

  if (topic && TOPICS.some((item) => item.value === topic)) {
    values.topic = topic;
  }

  return values;
}

/*
  Форма заявки — controlled-форма:
  все значения хранятся в одном объекте state values,
  каждое поле получает value из state и меняет его через handleChange.
*/
function OrderPage() {
  const [searchParams] = useSearchParams();
  const { products, isLoading: productsLoading } = useProducts();
  const { cartItems, promoCode, clearCart } = useShop();

  const [values, setValues] = useState(() => getInitialValues(searchParams));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [message, setMessage] = useState('');
  const formRef = useRef(null);

  const cartProducts = getCartProducts(cartItems, products);
  const cartTotals = calculateTotals(cartProducts, promoCode);

  // Черновик формы: сохраняем при каждом изменении (кроме согласия).
  useEffect(() => {
    if (status === 'success') {
      return;
    }

    const { agreement: _agreement, ...draft } = values;
    const isEmpty = Object.values(draft).every((value) => value === '');

    if (isEmpty) {
      removeStorage(DRAFT_KEY);
    } else {
      writeStorage(DRAFT_KEY, draft);
    }
  }, [values, status]);

  // Дополнительная проверка, которую нельзя сделать без данных корзины.
  function validateAll(currentValues) {
    const result = validateOrderForm(currentValues);

    if (currentValues.topic === 'cart' && cartProducts.length === 0) {
      result.topic = 'Корзина пуста — добавьте товары или выберите другую тему.';
    }

    return result;
  }

  function updateFieldError(name, nextValues) {
    let fieldError = validateField(name, nextValues);

    if (name === 'topic' && !fieldError) {
      fieldError = validateAll(nextValues).topic ?? '';
    }

    setErrors((current) => {
      const next = { ...current };
      if (fieldError) {
        next[name] = fieldError;
      } else {
        delete next[name];
      }
      return next;
    });
  }

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    let nextValue = type === 'checkbox' ? checked : value;

    if (name === 'phone') {
      nextValue = formatPhone(value);

      // При стирании (Backspace) не возвращаем обратно скобку/дефис в конце,
      // иначе удалить символ форматирования было бы невозможно.
      if (value.length < values.phone.length) {
        nextValue = nextValue.replace(/\D+$/, '');
      }
    }

    const nextValues = { ...values, [name]: nextValue };
    setValues(nextValues);

    if (status !== 'idle' && status !== 'submitting') {
      setStatus('idle');
      setMessage('');
    }

    // Ошибку показываем «вживую» только для полей, которые пользователь уже трогал.
    if (touched[name] || errors[name]) {
      updateFieldError(name, nextValues);
    }

    // При смене темы товар становится обязательным/необязательным — перепроверяем его.
    if (name === 'topic' && (touched.product || errors.product)) {
      updateFieldError('product', nextValues);
    }
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched((current) => ({ ...current, [name]: true }));
    updateFieldError(name, values);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateAll(values);
    setErrors(validationErrors);
    setTouched(Object.fromEntries(Object.keys(INITIAL_ORDER_VALUES).map((name) => [name, true])));

    if (Object.keys(validationErrors).length > 0) {
      setStatus('error');
      setMessage('Проверьте правильность заполнения полей формы.');

      // Фокус на первое поле с ошибкой.
      const firstInvalid = Object.keys(INITIAL_ORDER_VALUES).find((name) => validationErrors[name]);
      formRef.current?.elements[firstInvalid]?.focus();
      return;
    }

    setStatus('submitting');
    setMessage('');

    const order = {
      ...values,
      name: values.name.trim(),
      email: values.email.trim(),
      comment: values.comment.trim(),
      productTitle: products.find((product) => String(product.id) === values.product)?.title ?? null,
      cart:
        values.topic === 'cart'
          ? {
              items: cartProducts.map(({ id, title, price, quantity }) => ({ id, title, price, quantity })),
              promoCode,
              total: cartTotals.total,
            }
          : null,
    };

    try {
      const savedOrder = await submitOrder(order);

      setStatus('success');
      setMessage(
        `Спасибо, ${order.name}! Заявка №${savedOrder.id} подготовлена. Мы свяжемся с вами по телефону ${order.phone} в ближайшее время.`,
      );
      setValues(INITIAL_ORDER_VALUES);
      setErrors({});
      setTouched({});
      removeStorage(DRAFT_KEY);

      if (values.topic === 'cart') {
        clearCart();
      }
    } catch (error) {
      setStatus('error');
      setMessage(error.message || 'Не удалось отправить заявку. Попробуйте ещё раз.');
    }
  }

  function handleReset() {
    setValues(INITIAL_ORDER_VALUES);
    setErrors({});
    setTouched({});
    setStatus('idle');
    setMessage('');
    removeStorage(DRAFT_KEY);
  }

  const productOptions = products.map((product) => ({
    value: String(product.id),
    label: `${product.title} — ${formatPrice(product.price)}${product.isAvailable ? '' : ' (нет в наличии)'}`,
  }));

  const isSubmitting = status === 'submitting';

  if (status === 'success') {
    return (
      <>
        <Breadcrumbs items={[{ label: 'Заявка' }]} />
        <section className="success" aria-labelledby="success-title">
          <div className="success__icon" aria-hidden="true">
            ✓
          </div>
          <h1 className="success__title" id="success-title">
            Заявка подготовлена
          </h1>
          <p className="success__text" role="status">
            {message}
          </p>
          <div className="success__actions">
            <Link className="button button--primary" to="/catalog">
              Вернуться в каталог
            </Link>
            <button className="button button--secondary" type="button" onClick={handleReset}>
              Отправить ещё одну заявку
            </button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Breadcrumbs items={[{ label: 'Заявка' }]} />

      <section className="section">
        <h1>Оформление заявки</h1>
        <p>
          Заполните форму, чтобы оформить заявку на товар или получить консультацию. Все поля, кроме комментария,
          обязательны. Черновик сохраняется автоматически.
        </p>

        <form className="order-form" ref={formRef} noValidate onSubmit={handleSubmit}>
          <div className="order-form__grid">
            <FormField
              label="Имя"
              name="name"
              value={values.name}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.name}
              placeholder="Введите ваше имя"
              autoComplete="given-name"
            />

            <FormField
              label="E-mail"
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.email}
              placeholder="example@mail.ru"
              autoComplete="email"
            />

            <FormField
              label="Телефон"
              name="phone"
              type="tel"
              value={values.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.phone}
              hint="Формат: +7 (900) 000-00-00 — маска подставится сама"
              placeholder="+7 (900) 000-00-00"
              inputMode="tel"
              autoComplete="tel"
            />

            <FormField
              label="Тема заявки"
              name="topic"
              type="select"
              value={values.topic}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.topic}
              placeholder="Выберите тему"
              options={TOPICS}
            />

            {values.topic === 'cart' ? (
              <div className="order-form__field order-form__field--wide">
                <p className="order-form__label">Товары из корзины</p>
                {cartProducts.length > 0 ? (
                  <div className="order-cart">
                    <ul className="order-cart__list">
                      {cartProducts.map((item) => (
                        <li key={item.id}>
                          {item.title} × {item.quantity} — {formatPrice(item.price * item.quantity)}
                        </li>
                      ))}
                    </ul>
                    <p className="order-cart__total">
                      Итого{promoCode ? ` с промокодом ${promoCode}` : ''}: {formatPrice(cartTotals.total)}
                    </p>
                  </div>
                ) : (
                  <p className="order-form__hint">
                    Корзина пуста. <Link to="/catalog">Перейти в каталог</Link>
                  </p>
                )}
              </div>
            ) : (
              <FormField
                label={values.topic === 'product' ? 'Товар' : 'Товар (необязательно)'}
                name="product"
                type="select"
                value={values.product}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.product}
                placeholder={productsLoading ? 'Загрузка списка товаров...' : 'Выберите товар'}
                options={productOptions}
                disabled={productsLoading}
                wide
              />
            )}

            <FormField
              label="Комментарий"
              name="comment"
              type="textarea"
              value={values.comment}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.comment}
              hint={`${values.comment.length} / ${COMMENT_MAX_LENGTH} символов`}
              placeholder="Укажите дополнительную информацию"
              wide
            />

            <div className="order-form__field order-form__field--wide">
              <label className="order-form__checkbox" htmlFor="order-agreement">
                <input
                  id="order-agreement"
                  name="agreement"
                  type="checkbox"
                  checked={values.agreement}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={errors.agreement ? true : undefined}
                  aria-describedby={errors.agreement ? 'order-agreement-error' : undefined}
                />
                Я согласен на обработку персональных данных
              </label>
              {errors.agreement && (
                <p className="order-form__error" id="order-agreement-error">
                  {errors.agreement}
                </p>
              )}
            </div>
          </div>

          <p className={message ? 'form-message form-message--error' : 'form-message'} role="status" aria-live="polite">
            {message}
          </p>

          <div className="order-form__actions">
            <button className="button button--secondary" type="button" onClick={handleReset} disabled={isSubmitting}>
              Очистить
            </button>
            <button className="button button--primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Отправка...' : 'Отправить заявку'}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

export default OrderPage;
