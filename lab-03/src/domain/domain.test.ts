import { describe, expect, it } from 'vitest';
import { calculateCart, changeQuantity } from './cart';
import { discountPercent, filterBooks } from './catalog';
import type { Book } from './models';
import { JsonCatalogRepository } from '../infrastructure/catalog/JsonCatalogRepository';
import { createOrder, validateCustomer } from './checkout';
import type { CheckoutForm } from './checkout';

const books: Book[] = [
  {
    id: 'a',
    title: 'Альфа',
    author: 'Автор',
    genre: 'Роман',
    price: 10000,
    oldPrice: 15000,
    rating: 4,
    year: 2000,
    pages: 100,
    description: '',
    inStock: true,
  },
  {
    id: 'b',
    title: 'Бета',
    author: 'Другой',
    genre: 'Роман',
    price: 20000,
    rating: 5,
    year: 2020,
    pages: 200,
    description: '',
    inStock: false,
  },
];
describe('каталог', () => {
  it('содержит нужное разнообразие', () => {
    const catalog = new JsonCatalogRepository().getAll();
    expect(catalog.length).toBeGreaterThanOrEqual(24);
    expect(catalog.length).toBeLessThanOrEqual(40);
    expect(
      new Set(catalog.map((book) => book.genre)).size,
    ).toBeGreaterThanOrEqual(4);
    expect(
      new Set(catalog.map((book) => book.author)).size,
    ).toBeGreaterThanOrEqual(8);
    expect(new Set(catalog.map((book) => book.id)).size).toBe(catalog.length);
  });
  it('фильтрует без учёта регистра и сортирует без изменения исходного массива', () => {
    expect(
      filterBooks(books, {
        query: 'а',
        genres: ['Роман'],
        inStock: false,
        sort: 'price-desc',
      }).map((book) => book.id),
    ).toEqual(['b', 'a']);
    expect(
      filterBooks(books, {
        query: 'АВТОР',
        genres: [],
        inStock: true,
        sort: 'title',
      }).map((book) => book.id),
    ).toEqual(['a']);
    expect(books[0].id).toBe('a');
  });
  it('вычисляет скидку', () => {
    expect(discountPercent(10000, 15000)).toBe(33);
    expect(discountPercent(10000)).toBe(0);
  });
});
describe('оформление', () => {
  const form: CheckoutForm = {
    name: 'Анна',
    email: 'a@example.ru',
    phone: '8 (999) 123-45-67',
    delivery: 'pickup',
    city: '',
    address: '',
    comment: '',
  };
  it('проверяет обязательные поля доставки и нормализует телефон', () => {
    const result = validateCustomer({ ...form, delivery: 'delivery' });
    expect(result.errors.city).toBeDefined();
    expect(result.errors.address).toBeDefined();
    expect(
      validateCustomer({ ...form, delivery: 'pickup' }).customer?.phone,
    ).toBe('+79991234567');
  });
  it('сохраняет снимок цены и покупателя', () => {
    const customer = validateCustomer({ ...form, delivery: 'pickup' }).customer;
    if (!customer) throw new Error('Ожидался покупатель');
    const order = createOrder(
      '1',
      '2026-01-01T00:00:00.000Z',
      customer,
      [{ productId: 'a', quantity: 2 }],
      books,
    );
    expect(order.total).toBe(20000);
    expect(order.lines[0].unitPrice).toBe(10000);
    expect(order.customer).not.toBe(customer);
  });
});
describe('корзина', () => {
  it('считает суммы по актуальным ценам', () => {
    expect(calculateCart([{ productId: 'a', quantity: 2 }], books)).toEqual({
      items: 2,
      beforeDiscount: 30000,
      discount: 10000,
      total: 20000,
      canCheckout: true,
    });
  });
  it('ограничивает количество и блокирует недоступные товары', () => {
    const cart = [{ productId: 'b', quantity: 2 }];
    expect(changeQuantity(cart, 'b', 3, books)).toEqual(cart);
    expect(changeQuantity(cart, 'b', 1, books)[0].quantity).toBe(1);
    expect(changeQuantity([], 'a', 11, books)).toEqual([]);
    expect(calculateCart(cart, books).canCheckout).toBe(false);
    expect(
      calculateCart([{ productId: 'missing', quantity: 1 }], books).canCheckout,
    ).toBe(false);
  });
});
