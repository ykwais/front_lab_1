import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { books } from '../../app/catalog';
import { useCart } from '../../app/CartProvider';
import { calculateCart } from '../../domain/cart';
import { CartItem } from '../components/CartItem';
import { formatPrice } from '../format';

export function CartPage() {
  const { cart, setQuantity, remove, error } = useCart();
  const totals = calculateCart(cart, books);

  useEffect(() => {
    document.title = 'Корзина — ykwaishop';
  }, []);

  return (
    <>
      <h1>Корзина</h1>
      {error && <p role="alert">{error}</p>}
      {cart.length === 0 ? (
        <p>
          Корзина пуста. <Link to="/">Перейти в каталог</Link>
        </p>
      ) : (
        <>
          {cart.map((line) => (
            <CartItem
              key={line.productId}
              line={line}
              book={books.find((book) => book.id === line.productId)}
              setQuantity={setQuantity}
              remove={remove}
            />
          ))}
          <section aria-labelledby="cart-totals">
            <h2 id="cart-totals">Итого</h2>
            <p>Количество книг: {totals.items}</p>
            <p>Сумма без скидки: {formatPrice(totals.beforeDiscount)}</p>
            <p>Скидка: {formatPrice(totals.discount)}</p>
            <p>
              <strong>К оплате: {formatPrice(totals.total)}</strong>
            </p>
            {!totals.canCheckout && (
              <p>Удалите недоступные книги, чтобы продолжить.</p>
            )}
            {totals.canCheckout ? (
              <Link to="/checkout">Оформить заказ</Link>
            ) : (
              <button type="button" disabled>
                Оформить заказ
              </button>
            )}
          </section>
        </>
      )}
    </>
  );
}
