import type { Book, CartLine, Order } from '../../domain/models';

export interface CatalogRepository {
  getAll(): readonly Book[];
}
export interface CartRepository {
  read(): CartLine[];
  write(cart: readonly CartLine[]): void;
}
export interface OrderRepository {
  read(): Order[];
  write(orders: readonly Order[]): void;
}
