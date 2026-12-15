/*
  Валидация формы заявки. Функция validateOrderForm принимает объект
  значений формы и возвращает объект ошибок { имяПоля: 'текст ошибки' }.
  Пустой объект означает, что форма заполнена верно.
*/

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_PATTERN = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
export const NAME_PATTERN = /^[A-Za-zА-Яа-яЁё\s-]+$/;

export const COMMENT_MAX_LENGTH = 500;

export const TOPICS = [
  { value: 'product', label: 'Заказ товара' },
  { value: 'cart', label: 'Заказ товаров из корзины' },
  { value: 'consultation', label: 'Консультация по подбору' },
  { value: 'delivery', label: 'Доставка' },
];

export const INITIAL_ORDER_VALUES = {
  name: '',
  email: '',
  phone: '',
  topic: '',
  product: '',
  comment: '',
  agreement: false,
};

export function validateField(name, values) {
  const value = typeof values[name] === 'string' ? values[name].trim() : values[name];

  switch (name) {
    case 'name':
      if (value === '') return 'Введите имя.';
      if (value.length < 2) return 'Имя должно содержать не меньше 2 символов.';
      if (!NAME_PATTERN.test(value)) return 'Имя может содержать только буквы, пробел и дефис.';
      return '';

    case 'email':
      if (value === '') return 'Введите e-mail.';
      if (!EMAIL_PATTERN.test(value)) return 'Введите корректный e-mail, например example@mail.ru.';
      return '';

    case 'phone':
      if (value === '') return 'Введите номер телефона.';
      if (!PHONE_PATTERN.test(value)) return 'Введите телефон полностью в формате +7 (900) 000-00-00.';
      return '';

    case 'topic':
      return value === '' ? 'Выберите тему заявки.' : '';

    case 'product':
      // Товар обязателен только для темы «Заказ товара».
      return values.topic === 'product' && value === '' ? 'Выберите товар.' : '';

    case 'comment':
      return value.length > COMMENT_MAX_LENGTH
        ? `Комментарий не должен быть длиннее ${COMMENT_MAX_LENGTH} символов.`
        : '';

    case 'agreement':
      return value ? '' : 'Необходимо согласие на обработку данных.';

    default:
      return '';
  }
}

export function validateOrderForm(values) {
  const errors = {};

  Object.keys(INITIAL_ORDER_VALUES).forEach((name) => {
    const message = validateField(name, values);
    if (message) {
      errors[name] = message;
    }
  });

  return errors;
}

/*
  Маска телефона: из любых введённых цифр собирает строку
  вида +7 (900) 000-00-00. Ведущие 7 или 8 считаются кодом страны.
*/
export function formatPhone(rawValue) {
  let digits = rawValue.replace(/\D/g, '');

  if (digits.startsWith('7') || digits.startsWith('8')) {
    digits = digits.slice(1);
  }

  digits = digits.slice(0, 10);

  if (digits.length === 0) {
    return '';
  }

  let result = `+7 (${digits.slice(0, 3)}`;

  if (digits.length >= 3) result += ')';
  if (digits.length > 3) result += ` ${digits.slice(3, 6)}`;
  if (digits.length > 6) result += `-${digits.slice(6, 8)}`;
  if (digits.length > 8) result += `-${digits.slice(8, 10)}`;

  return result;
}
