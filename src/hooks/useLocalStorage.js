import { useEffect, useRef, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage.js';

/*
  Аналог useState, но значение синхронизируется с localStorage:
  - начальное значение читается из хранилища (ленивая инициализация);
  - при каждом изменении состояние записывается обратно (useEffect);
  - изменения из другой вкладки браузера подхватываются через событие storage.
*/
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readStorage(key, initialValue));
  // initialValue хранится в ref: это значение по умолчанию, оно не должно перезапускать эффект.
  const initialValueRef = useRef(initialValue);

  useEffect(() => {
    writeStorage(key, value);
  }, [key, value]);

  useEffect(() => {
    function handleStorage(event) {
      if (event.key === key) {
        setValue(readStorage(key, initialValueRef.current));
      }
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key]);

  return [value, setValue];
}
