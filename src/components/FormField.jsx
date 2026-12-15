/*
  Универсальное поле формы: label + поле + подсказка + текст ошибки.
  В зависимости от type рисует <input>, <select> или <textarea>.

  Поле controlled: значение (value) и обработчик (onChange) приходят
  из родителя через props, сам FormField состояния не хранит.
  aria-invalid и aria-describedby связывают поле с текстом ошибки
  для экранных дикторов.
*/
function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  hint,
  options = [],
  placeholder,
  wide = false,
  ...rest
}) {
  const id = `order-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  const commonProps = {
    id,
    name,
    value,
    onChange,
    onBlur,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    ...rest,
  };

  let control;

  if (type === 'select') {
    control = (
      <select className="order-form__select" {...commonProps}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  } else if (type === 'textarea') {
    control = <textarea className="order-form__textarea" placeholder={placeholder} rows={4} {...commonProps} />;
  } else {
    control = <input className="order-form__input" type={type} placeholder={placeholder} {...commonProps} />;
  }

  return (
    <div className={wide ? 'order-form__field order-form__field--wide' : 'order-form__field'}>
      <label className="order-form__label" htmlFor={id}>
        {label}
      </label>

      {control}

      {hint && (
        <small className="order-form__hint" id={`${id}-hint`}>
          {hint}
        </small>
      )}
      {error && (
        <p className="order-form__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

export default FormField;
