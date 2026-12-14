import { describe, expect, it } from 'vitest';
import { LocalCartRepository, LocalOrderRepository } from './localStorage';
import type { Order } from '../../domain/models';

class MemoryStorage implements Storage {
  private data = new Map<string, string>();
  get length() {
    return this.data.size;
  }
  clear() {
    this.data.clear();
  }
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  key(index: number) {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
}
describe('локальное хранилище', () => {
  it('сохраняет и читает корзину', () => {
    const repo = new LocalCartRepository(new MemoryStorage());
    repo.write([{ productId: 'a', quantity: 2 }]);
    expect(repo.read()).toEqual([{ productId: 'a', quantity: 2 }]);
  });
  it('считает некорректный JSON и неправильные данные пустым хранилищем', () => {
    const storage = new MemoryStorage();
    storage.setItem('ykwaishop.cart', '{');
    expect(new LocalCartRepository(storage).read()).toEqual([]);
    storage.setItem('ykwaishop.cart', '[{"productId":"x","quantity":11}]');
    expect(new LocalCartRepository(storage).read()).toEqual([]);
    storage.setItem('ykwaishop.orders', '[{"id":"bad"}]');
    expect(new LocalOrderRepository(storage).read()).toEqual([]);
  });
  it('сохраняет и читает заказы', () => {
    const storage = new MemoryStorage();
    const orders: Order[] = [
      {
        id: '1',
        createdAt: '2026-01-01T00:00:00.000Z',
        customer: {
          name: 'Анна',
          email: 'a@example.ru',
          phone: '+79991234567',
          comment: '',
          delivery: 'pickup',
        },
        lines: [
          { title: 'Книга', author: 'Автор', unitPrice: 10000, quantity: 1 },
        ],
        total: 10000,
      },
    ];
    const repository = new LocalOrderRepository(storage);
    repository.write(orders);
    expect(repository.read()).toEqual(orders);
    expect(JSON.parse(storage.getItem('ykwaishop.orders') ?? 'null')).toEqual(
      orders,
    );
  });
  it('не скрывает ошибку записи', () => {
    class BrokenStorage extends MemoryStorage {
      setItem(): never {
        throw new Error('quota');
      }
    }
    expect(() =>
      new LocalCartRepository(new BrokenStorage()).write([]),
    ).toThrow('quota');
  });
});
