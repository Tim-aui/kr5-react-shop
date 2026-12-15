// Рейтинг товара звёздами: заполненная часть — ширина в процентах.
function Rating({ value, reviews }) {
  const percent = Math.round((value / 5) * 100);

  return (
    <p className="rating">
      <span className="rating__stars" aria-hidden="true">
        <span className="rating__fill" style={{ width: `${percent}%` }} />
      </span>
      <span className="rating__value">{value.toFixed(1)}</span>
      {reviews !== undefined && <span className="rating__reviews">({reviews} отзывов)</span>}
      <span className="visually-hidden">Рейтинг {value} из 5</span>
    </p>
  );
}

export default Rating;
