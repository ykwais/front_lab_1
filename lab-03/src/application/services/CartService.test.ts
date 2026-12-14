import { describe, expect, it } from 'vitest';
import type { CartRepository } from '../ports/repositories';
import type { Book, CartLine } from '../../domain/models';
import { CartService } from './CartService';

class MemoryCartRepository implements CartRepository {
  private cart: CartLine[] = [];
  read(): CartLine[] {
    return this.cart.map((line) => ({ ...line }));
  }
  write(cart: readonly CartLine[]): void {
    this.cart = cart.map((line) => ({ ...line }));
  }
}

const books: Book[] = [
  {
    id: 'a',
    title: 'Книга',
    author: 'Автор',
    genre: 'Роман',
    price: 10000,
    rating: 4,
    year: 2020,
    pages: 200,
    description: '',
    inStock: true,
  },
  {
    id: 'b',
    title: 'Нет в наличии',
    author: 'Автор',
    genre: 'Роман',
    price: 20000,
    rating: 4,
    year: 2020,
    pages: 200,
    description: '',
    inStock: false,
  },
];

describe('изменение сохранённой корзины', () => {
  it('сохраняет изменение количества и удаление', () => {
    const repository = new MemoryCartRepository();
    const service = new CartService(repository, books);
    const cart = service.setQuantity([], 'a', 2);
    expect(repository.read()).toEqual([{ productId: 'a', quantity: 2 }]);
    service.remove(cart, 'a');
    expect(repository.read()).toEqual([]);
  });

  it('не увеличивает количество недоступной книги', () => {
    const repository = new MemoryCartRepository();
    const service = new CartService(repository, books);
    const cart = [{ productId: 'b', quantity: 2 }];
    expect(service.setQuantity(cart, 'b', 3)).toEqual(cart);
    expect(service.setQuantity(cart, 'b', 1)[0].quantity).toBe(1);
  });

  it('сообщает об ошибке сохранения', () => {
    const repository: CartRepository = {
      read: () => [],
      write: () => {
        throw new Error('Ошибка записи');
      },
    };
    const service = new CartService(repository, books);
    expect(() => service.setQuantity([], 'a', 1)).toThrow('Ошибка записи');
  });
});
