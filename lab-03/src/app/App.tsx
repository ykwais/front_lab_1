import { Link, Route, Routes } from 'react-router-dom';
import { CartProvider, useCart } from './CartProvider';
import { CatalogPage } from '../presentation/pages/CatalogPage';
import { ProductPage } from '../presentation/pages/ProductPage';
import { CartPage } from '../presentation/pages/CartPage';
import styles from './App.module.css';

function Layout() {
  const { cart } = useCart();
  const count = cart.reduce((total, line) => total + line.quantity, 0);
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/">Полка</Link>
        <Link to="/cart">Корзина: {count}</Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

function NotFound() {
  return (
    <>
      <h1>Страница не найдена</h1>
      <Link to="/">Вернуться в каталог</Link>
    </>
  );
}

export function App() {
  return (
    <CartProvider>
      <Layout />
    </CartProvider>
  );
}
