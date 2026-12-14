import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../format';
import { formatDate, readOrders } from '../orders';

export function OrdersPage() {
  const orders = readOrders().slice().reverse();
  useEffect(() => {
    document.title = 'История заказов — ykwaishop';
  }, []);
  return (
    <>
      <h1>История заказов</h1>
      {orders.length === 0 ? (
        <p>
          Заказов пока нет. <Link to="/">Перейти в каталог</Link>
        </p>
      ) : (
        <ul>
          {orders.map((order) => (
            <li key={order.id}>
              <Link to={`/order/${encodeURIComponent(order.id)}`}>
                Заказ {order.id}
              </Link>
              <p>
                {formatDate(order.createdAt)} · {formatPrice(order.total)} ·
                Позиций: {order.lines.length}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
