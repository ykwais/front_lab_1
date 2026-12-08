import { describe, expect, it } from 'vitest';
import { LocalCartRepository, LocalOrderRepository } from './localStorage';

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
    storage.setItem('polka.cart', '{');
    expect(new LocalCartRepository(storage).read()).toEqual([]);
    storage.setItem('polka.cart', '[{"productId":"x","quantity":11}]');
    expect(new LocalCartRepository(storage).read()).toEqual([]);
    storage.setItem('polka.orders', '[{"id":"bad"}]');
    expect(new LocalOrderRepository(storage).read()).toEqual([]);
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
