import type {
  CartRepository,
  OrderRepository,
} from '../../application/ports/repositories';
import type { CartLine, Customer, Order, OrderLine } from '../../domain/models';
import { CART_KEY, ORDERS_KEY } from './keys';

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function quantity(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 10
  );
}
function cartLine(value: unknown): value is CartLine {
  return (
    record(value) &&
    typeof value.productId === 'string' &&
    value.productId.length > 0 &&
    quantity(value.quantity)
  );
}
function customer(value: unknown): value is Customer {
  return (
    record(value) &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    typeof value.phone === 'string' &&
    typeof value.comment === 'string' &&
    (value.delivery === 'pickup' ||
      (value.delivery === 'delivery' &&
        typeof value.city === 'string' &&
        typeof value.address === 'string'))
  );
}
function orderLine(value: unknown): value is OrderLine {
  return (
    record(value) &&
    typeof value.title === 'string' &&
    typeof value.author === 'string' &&
    typeof value.unitPrice === 'number' &&
    Number.isSafeInteger(value.unitPrice) &&
    value.unitPrice >= 0 &&
    quantity(value.quantity)
  );
}
function order(value: unknown): value is Order {
  return (
    record(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.createdAt === 'string' &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    customer(value.customer) &&
    Array.isArray(value.lines) &&
    value.lines.length > 0 &&
    value.lines.every(orderLine) &&
    typeof value.total === 'number' &&
    Number.isSafeInteger(value.total) &&
    value.total >= 0
  );
}
function readArray<T>(
  storage: Storage,
  key: string,
  guard: (value: unknown) => value is T,
  validArray: (items: T[]) => boolean = () => true,
): T[] {
  const raw = storage.getItem(key);
  if (raw === null) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed) || !parsed.every(guard) || !validArray(parsed)) {
    return [];
  }
  return parsed;
}
export class LocalCartRepository implements CartRepository {
  constructor(private readonly storage: Storage) {}
  read(): CartLine[] {
    return readArray(
      this.storage,
      CART_KEY,
      cartLine,
      (lines) =>
        new Set(lines.map((line) => line.productId)).size === lines.length,
    );
  }
  write(cart: readonly CartLine[]): void {
    this.storage.setItem(CART_KEY, JSON.stringify(cart));
  }
}
export class LocalOrderRepository implements OrderRepository {
  constructor(private readonly storage: Storage) {}
  read(): Order[] {
    return readArray(this.storage, ORDERS_KEY, order);
  }
  write(orders: readonly Order[]): void {
    this.storage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }
}
