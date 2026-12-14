import { Link, Route, Routes } from 'react-router-dom';
import { useEffect } from 'react';
import { CartProvider, useCart } from './CartProvider';
import { CatalogPage } from '../presentation/pages/CatalogPage';
import { ProductPage } from '../presentation/pages/ProductPage';
import { CartPage } from '../presentation/pages/CartPage';
import { CheckoutPage } from '../presentation/pages/CheckoutPage';
import { OrderPage } from '../presentation/pages/OrderPage';
import { OrdersPage } from '../presentation/pages/OrdersPage';
import styles from './App.module.css';

function Layout() {
  const { cart } = useCart();
  const count = cart.reduce((total, line) => total + line.quantity, 0);
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link className={styles.brand} to="/">
          <span className={styles.brandMark} aria-hidden="true">
            y
          </span>
          ykwaishop
        </Link>
        <nav className={styles.navigation} aria-label="Основная навигация">
          <Link to="/orders">История заказов</Link>
          <Link to="/cart">
            Корзина <span className={styles.count}>{count}</span>
          </Link>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order/:id" element={<OrderPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

function NotFound() {
  useEffect(() => {
    document.title = 'Страница не найдена — ykwaishop';
  }, []);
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
