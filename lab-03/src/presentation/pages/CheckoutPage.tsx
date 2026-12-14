import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { books } from '../../app/catalog';
import { useCart } from '../../app/CartProvider';
import { CheckoutService } from '../../application/services/CheckoutService';
import { calculateCart } from '../../domain/cart';
import { validateCustomer } from '../../domain/checkout';
import type { CheckoutForm, FormErrors } from '../../domain/checkout';
import {
  LocalCartRepository,
  LocalOrderRepository,
} from '../../infrastructure/storage/localStorage';
import { CheckoutFields } from '../components/CheckoutFields';
import styles from './CheckoutPage.module.css';

const initialForm: CheckoutForm = {
  name: '',
  email: '',
  phone: '',
  delivery: 'pickup',
  city: '',
  address: '',
  comment: '',
};

export function CheckoutPage() {
  const { cart, clearAfterCheckout } = useCart();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [storageError, setStorageError] = useState('');
  const submitting = useRef(false);
  const navigate = useNavigate();
  const canCheckout = calculateCart(cart, books).canCheckout;

  useEffect(() => {
    document.title = 'Оформление заказа — ykwaishop';
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !canCheckout) return;
    const result = validateCustomer(form);
    setErrors(result.errors);
    if (!result.customer) return;
    submitting.current = true;
    try {
      const service = new CheckoutService(
        new LocalOrderRepository(window.localStorage),
        new LocalCartRepository(window.localStorage),
        books,
        () => crypto.randomUUID(),
        () => new Date(),
      );
      const placed = service.placeOrder(result.customer, cart);
      if (placed.cartCleared) clearAfterCheckout();
      navigate(`/order/${encodeURIComponent(placed.order.id)}`, {
        state: { cartNotCleared: !placed.cartCleared },
      });
    } catch {
      setStorageError('Не удалось сохранить заказ. Попробуйте ещё раз.');
      submitting.current = false;
    }
  }

  return (
    <>
      <h1>Оформление заказа</h1>
      {!canCheckout && (
        <p>
          Для оформления нужна корзина с доступными книгами.{' '}
          <Link to="/cart">Перейти в корзину</Link>
        </p>
      )}
      {storageError && <p role="alert">{storageError}</p>}
      <form className={styles.form} noValidate onSubmit={submit}>
        <CheckoutFields
          form={form}
          errors={errors}
          update={(changes) =>
            setForm((previous) => ({ ...previous, ...changes }))
          }
        />
        <button type="submit" disabled={!canCheckout}>
          Подтвердить заказ
        </button>
      </form>
    </>
  );
}
