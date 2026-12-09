import { changeQuantity } from '../../domain/cart';
import type { Book, CartLine } from '../../domain/models';
import type { CartRepository } from '../ports/repositories';

export class CartService {
  constructor(
    private readonly repository: CartRepository,
    private readonly books: readonly Book[],
  ) {}

  setQuantity(
    cart: readonly CartLine[],
    productId: string,
    quantity: number,
  ): CartLine[] {
    const next = changeQuantity(cart, productId, quantity, this.books);
    this.repository.write(next);
    return next;
  }

  remove(cart: readonly CartLine[], productId: string): CartLine[] {
    const next = cart.filter((line) => line.productId !== productId);
    this.repository.write(next);
    return next;
  }
}
