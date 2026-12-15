import { useContext } from 'react';
import { ShopContext } from '../context/ShopContext.js';

export function useShop() {
  const context = useContext(ShopContext);

  if (!context) {
    throw new Error('useShop нужно вызывать внутри <ShopProvider>');
  }

  return context;
}
