function Loader({ text = 'Загрузка...' }) {
  return (
    <div className="loader" role="status">
      <span className="loader__spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}

export default Loader;
