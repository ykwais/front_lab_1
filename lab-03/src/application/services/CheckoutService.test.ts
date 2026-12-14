import { describe, expect, it } from 'vitest';
import { CheckoutService } from './CheckoutService';
import type { CartRepository, OrderRepository } from '../ports/repositories';
import type { Book, CartLine, Customer, Order } from '../../domain/models';

const book: Book = {
  id: 'a',
  title: 'Книга',
  author: 'Автор',
  genre: 'Роман',
  price: 10000,
  rating: 4,
  year: 2020,
  pages: 100,
  description: '',
  inStock: true,
};
const customer: Customer = {
  name: 'Анна',
  email: 'a@example.ru',
  phone: '+79991234567',
  comment: '',
  delivery: 'pickup',
};

class MemoryOrders implements OrderRepository {
  orders: Order[] = [];
  read() {
    return [...this.orders];
  }
  write(orders: readonly Order[]) {
    this.orders = [...orders];
  }
}
class MemoryCart implements CartRepository {
  lines: CartLine[] = [{ productId: 'a', quantity: 2 }];
  read() {
    return [...this.lines];
  }
  write(lines: readonly CartLine[]) {
    this.lines = [...lines];
  }
}

describe('оформление заказа', () => {
  it('создаёт два разных заказа и сохраняет снимок цены', () => {
    const orders = new MemoryOrders();
    const cart = new MemoryCart();
    let counter = 0;
    const service = new CheckoutService(
      orders,
      cart,
      [book],
      () => String(++counter),
      () => new Date('2026-01-01T00:00:00Z'),
    );
    const first = service.placeOrder(customer, cart.read());
    expect(first.cartCleared).toBe(true);
    expect(cart.read()).toEqual([]);
    cart.write([{ productId: 'a', quantity: 1 }]);
    service.placeOrder(customer, cart.read());
    expect(orders.read().map((order) => order.id)).toEqual(['1', '2']);
    expect(orders.read()[0].lines[0].unitPrice).toBe(10000);
  });

  it('не очищает корзину при ошибке записи заказа', () => {
    const cart = new MemoryCart();
    const orders: OrderRepository = {
      read: () => [],
      write: () => {
        throw new Error('Ошибка');
      },
    };
    const service = new CheckoutService(
      orders,
      cart,
      [book],
      () => '1',
      () => new Date(),
    );
    expect(() => service.placeOrder(customer, cart.read())).toThrow();
    expect(cart.read()).toHaveLength(1);
  });

  it('сообщает о сохранённом заказе при ошибке очистки корзины', () => {
    const orders = new MemoryOrders();
    const cart: CartRepository = {
      read: () => [{ productId: 'a', quantity: 1 }],
      write: () => {
        throw new Error('Ошибка');
      },
    };
    const service = new CheckoutService(
      orders,
      cart,
      [book],
      () => '1',
      () => new Date(),
    );
    expect(service.placeOrder(customer, cart.read()).cartCleared).toBe(false);
    expect(orders.read()).toHaveLength(1);
  });
});
