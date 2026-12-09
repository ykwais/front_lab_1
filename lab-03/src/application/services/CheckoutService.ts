import { createOrder } from '../../domain/checkout';
import type { Book, CartLine, Customer, Order } from '../../domain/models';
import type { CartRepository, OrderRepository } from '../ports/repositories';

export class CheckoutService {
  constructor(
    private readonly orders: OrderRepository,
    private readonly cart: CartRepository,
    private readonly books: readonly Book[],
    private readonly newId: () => string,
    private readonly now: () => Date,
  ) {}

  placeOrder(
    customer: Customer,
    lines: readonly CartLine[],
  ): { order: Order; cartCleared: boolean } {
    const previousOrders = this.orders.read();
    let id = this.newId();
    while (previousOrders.some((order) => order.id === id)) {
      id = this.newId();
    }
    const order = createOrder(
      id,
      this.now().toISOString(),
      customer,
      lines,
      this.books,
    );
    this.orders.write([...previousOrders, order]);
    try {
      this.cart.write([]);
      return { order, cartCleared: true };
    } catch {
      return { order, cartCleared: false };
    }
  }
}
