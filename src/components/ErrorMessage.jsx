// Сообщение об ошибке загрузки с кнопкой повторной загрузки.
function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-box" role="alert">
      <p className="error-box__title">Не удалось загрузить данные</p>
      <p className="error-box__text">{message}</p>
      {onRetry && (
        <button className="button button--primary" type="button" onClick={onRetry}>
          Повторить загрузку
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
