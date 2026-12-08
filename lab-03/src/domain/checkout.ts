import type { Book, CartLine, Customer, Order } from './models';
import { calculateCart } from './cart';

export interface CheckoutForm {
  name: string;
  email: string;
  phone: string;
  delivery: 'pickup' | 'delivery';
  city: string;
  address: string;
  comment: string;
}
export type FormErrors = Partial<Record<keyof CheckoutForm, string>>;
export function validateCustomer(form: CheckoutForm): {
  customer: Customer | null;
  errors: FormErrors;
} {
  const errors: FormErrors = {};
  const name = form.name.trim();
  const email = form.email.trim();
  const comment = form.comment.trim();
  const digits = form.phone.replace(/[\s()-]/g, '');
  if (name.length < 2 || name.length > 60)
    errors.name = 'Имя должно содержать от 2 до 60 символов';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = 'Укажите корректный email';
  if (!/^(\+7|7|8)\d{10}$/.test(digits))
    errors.phone = 'Укажите российский номер телефона';
  if (form.comment.length > 300) errors.comment = 'Максимум 300 символов';
  if (form.delivery === 'delivery' && !form.city.trim())
    errors.city = 'Укажите город';
  if (form.delivery === 'delivery' && !form.address.trim())
    errors.address = 'Укажите адрес';
  if (Object.keys(errors).length) return { customer: null, errors };
  const base = { name, email, phone: '+7' + digits.slice(-10), comment };
  const customer: Customer =
    form.delivery === 'pickup'
      ? { ...base, delivery: 'pickup' }
      : {
          ...base,
          delivery: 'delivery',
          city: form.city.trim(),
          address: form.address.trim(),
        };
  return { customer, errors };
}
export function createOrder(
  id: string,
  createdAt: string,
  customer: Customer,
  cart: readonly CartLine[],
  books: readonly Book[],
): Order {
  const totals = calculateCart(cart, books);
  if (!totals.canCheckout) throw new Error('Корзина недоступна для оформления');
  const lines = cart.map((line) => {
    const book = books.find((item) => item.id === line.productId);
    if (!book) throw new Error('Книга не найдена');
    return {
      title: book.title,
      author: book.author,
      unitPrice: book.price,
      quantity: line.quantity,
    };
  });
  return {
    id,
    createdAt,
    customer: { ...customer },
    lines,
    total: totals.total,
  };
}
