import { useEffect, useRef, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage.js';

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readStorage(key, initialValue));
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
