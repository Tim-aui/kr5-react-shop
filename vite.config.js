import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// BASE_PATH задаётся при сборке для GitHub Pages (/kr5-react-shop/),
// локально приложение работает от корня сайта.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
})
