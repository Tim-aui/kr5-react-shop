import { useCallback, useEffect, useState } from 'react';
import { getProductById, getProducts } from '../api/productsApi.js';

/*
  Загрузка списка товаров через API-слой.
  Возвращает { products, isLoading, error, reload }.

  - useEffect запускает загрузку при монтировании и при вызове reload();
  - AbortController отменяет запрос, если пользователь ушёл со страницы
    раньше, чем данные загрузились (нет обновления state у размонтированного компонента);
  - reload() — повторная загрузка с обходом кэша (кнопка «Повторить»).
*/
export function useProducts() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getProducts({ signal: controller.signal, force: reloadKey > 0 })
      .then((data) => setProducts(data))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  // Сброс состояния делаем в обработчике, а не в эффекте:
  // эффект только синхронизирует компонент с сервером.
  const reload = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  return { products, isLoading, error, reload };
}

/*
  Загрузка одного товара по id из параметра маршрута.
  product === null после загрузки означает «Товар не найден».
  При смене productId страница товара пересоздаётся (key={productId}),
  поэтому состояние начинается заново с isLoading = true.
*/
export function useProduct(productId) {
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getProductById(productId, { signal: controller.signal })
      .then((data) => setProduct(data))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [productId, reloadKey]);

  // Сброс состояния делаем в обработчике, а не в эффекте:
  // эффект только синхронизирует компонент с сервером.
  const reload = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  return { product, isLoading, error, reload };
}
