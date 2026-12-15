import { useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage.js';

const THEME_KEY = 'kr5-theme';

function getInitialTheme() {
  const saved = readStorage(THEME_KEY, null);

  if (saved === 'light' || saved === 'dark') {
    return saved;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/*
  Тёмная / светлая тема. Выбранная тема хранится в localStorage
  и применяется через атрибут data-theme на <html>,
  а CSS-переменные переопределяются в App.css.
*/
export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writeStorage(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'));

  return { theme, toggleTheme };
}
