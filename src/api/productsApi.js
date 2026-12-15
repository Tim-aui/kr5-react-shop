const API_URL = import.meta.env.VITE_API_URL;
const IS_MOCK = !API_URL;
const MOCK_URL = `${import.meta.env.BASE_URL}products.json`;

const MOCK_DELAY = 400;

let productsCache = null;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);

    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Запрос отменён', 'AbortError'));
    });
  });
}

let simulatedErrorShown = false;

function isErrorSimulated() {
  const mode = new URLSearchParams(window.location.search).get('apiError');
  return mode === 'always' || (mode === '1' && !simulatedErrorShown);
}

async function request(url, { signal } = {}) {
  if (IS_MOCK) {
    await wait(MOCK_DELAY, signal);
  }

  if (isErrorSimulated()) {
    simulatedErrorShown = true;
    throw new ApiError('Сервер временно недоступен (имитация ошибки).', 503);
  }

  let response;

  try {
    response = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError('Не удалось подключиться к серверу. Проверьте интернет-соединение.', 0);
  }

  if (!response.ok) {
    throw new ApiError(`Ошибка загрузки данных (код ${response.status}).`, response.status);
  }

  try {
    return await response.json();
  } catch {
    throw new ApiError('Сервер вернул данные в неверном формате.', response.status);
  }
}

export async function getProducts({ signal, force = false } = {}) {
  if (productsCache && !force && !isErrorSimulated()) {
    return productsCache;
  }

  const data = await request(IS_MOCK ? MOCK_URL : `${API_URL}/products`, { signal });

  if (!Array.isArray(data)) {
    throw new ApiError('Сервер вернул данные в неверном формате.', 500);
  }

  productsCache = data;
  return data;
}

export async function getProductById(productId, { signal } = {}) {
  const id = Number(productId);

  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  if (IS_MOCK) {
    const products = await getProducts({ signal });
    return products.find((product) => product.id === id) ?? null;
  }

  try {
    return await request(`${API_URL}/products/${id}`, { signal });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}
