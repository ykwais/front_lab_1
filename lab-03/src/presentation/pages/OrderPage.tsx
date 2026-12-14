import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { formatPrice } from '../format';
import { formatDate, readOrders } from '../orders';

function cartWasNotCleared(value: unknown): boolean {
  return (
    typeof value === 'object' &&
    value !== null &&
    'cartNotCleared' in value &&
    value.cartNotCleared === true
  );
}

export function OrderPage() {
  const { id } = useParams();
  const location = useLocation();
  const order = readOrders().find((item) => item.id === id);
  useEffect(() => {
    document.title = order
      ? `Заказ ${order.id} — ykwaishop`
      : 'Заказ не найден — ykwaishop';
  }, [order]);
  if (!order)
    return (
      <>
        <h1>Заказ не найден</h1>
        <Link to="/orders">История заказов</Link>
      </>
    );
  return (
    <>
      <h1>Заказ {order.id}</h1>
      {cartWasNotCleared(location.state) && (
        <p role="alert">
          Заказ сохранён, но очистить корзину не удалось. Удалите товары из неё
          вручную.
        </p>
      )}
      <p>Дата: {formatDate(order.createdAt)}</p>
      <h2>Книги</h2>
      <ul>
        {order.lines.map((line, index) => (
          <li key={index}>
            {line.title} — {line.author}: {formatPrice(line.unitPrice)} ×{' '}
            {line.quantity} = {formatPrice(line.unitPrice * line.quantity)}
          </li>
        ))}
      </ul>
      <p>
        <strong>Итого: {formatPrice(order.total)}</strong>
      </p>
      <h2>Покупатель</h2>
      <p>Имя: {order.customer.name}</p>
      <p>Email: {order.customer.email}</p>
      <p>Телефон: {order.customer.phone}</p>
      <p>
        Получение:{' '}
        {order.customer.delivery === 'pickup' ? 'Самовывоз' : 'Доставка'}
      </p>
      {order.customer.delivery === 'delivery' && (
        <p>
          Адрес: {order.customer.city}, {order.customer.address}
        </p>
      )}
      {order.customer.comment && <p>Комментарий: {order.customer.comment}</p>}
      <Link to="/orders">История заказов</Link>
    </>
  );
}
