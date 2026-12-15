import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// Стили из КР №3–4 подключаются первыми, App.css (стили КР №5) — после них.
import './index.css';
import './responsive.css';
import { ShopProvider } from './context/ShopProvider.jsx';
import App from './App.jsx';

// basename нужен для GitHub Pages, где сайт открывается по адресу /kr5-react-shop/.
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <ShopProvider>
        <App />
      </ShopProvider>
    </BrowserRouter>
  </StrictMode>,
);
