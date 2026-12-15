// Постраничный вывод каталога. Номера страниц генерируются из totalPages.
function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className="pagination" aria-label="Страницы каталога">
      <button
        className="button button--secondary pagination__button"
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        ← Назад
      </button>

      <ul className="pagination__list">
        {pages.map((page) => (
          <li key={page}>
            <button
              className={page === currentPage ? 'button button--primary pagination__page' : 'button button--secondary pagination__page'}
              type="button"
              aria-current={page === currentPage ? 'page' : undefined}
              aria-label={`Страница ${page}`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          </li>
        ))}
      </ul>

      <button
        className="button button--secondary pagination__button"
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Вперёд →
      </button>
    </nav>
  );
}

export default Pagination;
