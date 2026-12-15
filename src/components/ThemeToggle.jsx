function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={onToggle}
      aria-pressed={isDark}
      title={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
    >
      <span aria-hidden="true">{isDark ? '☀' : '☾'}</span>
      <span className="visually-hidden">Тёмная тема</span>
    </button>
  );
}

export default ThemeToggle;
