/*
  API-слой для заявок.

  В mock-режиме отправка имитируется: задержка 1 секунда, заявке
  присваивается номер, она сохраняется в localStorage (история заявок).
  При подключении backend (VITE_API_URL) заявка отправляется POST-запросом.
*/

import { readStorage, writeStorage } from '../utils/storage.js';

const API_URL = import.meta.env.VITE_API_URL;
const ORDERS_KEY = 'kr5-orders';

export async function submitOrder(order) {
  if (API_URL) {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });

    if (!response.ok) {
      throw new Error(`Не удалось отправить заявку (код ${response.status}).`);
    }

    return response.json();
  }

  await new Promise((resolve) => setTimeout(resolve, 1000));

  const savedOrder = {
    ...order,
    id: Date.now().toString().slice(-6),
    createdAt: new Date().toISOString(),
  };

  writeStorage(ORDERS_KEY, [savedOrder, ...getOrders()]);
  return savedOrder;
}

export function getOrders() {
  const orders = readStorage(ORDERS_KEY, []);
  return Array.isArray(orders) ? orders : [];
}
