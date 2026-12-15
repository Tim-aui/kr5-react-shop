/*
  Безопасная работа с localStorage: в приватном режиме или при
  повреждённых данных JSON.parse / setItem могут бросить исключение —
  в этом случае приложение просто работает без сохранения.
*/

export function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // хранилище недоступно — не критично
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // хранилище недоступно — не критично
  }
}
