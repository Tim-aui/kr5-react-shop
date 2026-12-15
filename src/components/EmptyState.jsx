// Пустое состояние: каталог без результатов, пустая корзина, пустое избранное.
// titleAs="h1" — когда пустое состояние является основным содержимым страницы («Товар не найден»).
function EmptyState({ title, text, titleAs: Title = 'p', children }) {
  return (
    <div className="catalog-empty">
      <Title className="catalog-empty__title">{title}</Title>
      {text && <p className="catalog-empty__text">{text}</p>}
      {children}
    </div>
  );
}

export default EmptyState;
