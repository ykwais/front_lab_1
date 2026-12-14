import { Link } from 'react-router-dom';
import type { Book, CartLine } from '../../domain/models';
import { formatPrice } from '../format';
import styles from './CartItem.module.css';

interface Props {
  line: CartLine;
  book: Book | undefined;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
}

export function CartItem({ line, book, setQuantity, remove }: Props) {
  const unavailable = !book || !book.inStock;
  const label = book?.title ?? `Книга ${line.productId}`;

  return (
    <article className={styles.item}>
      <div>
        <h2>
          {book ? (
            <Link to={`/product/${encodeURIComponent(book.id)}`}>
              {book.title}
            </Link>
          ) : (
            label
          )}
        </h2>
        {book && <p>{book.author}</p>}
        {book && <p>Цена за книгу: {formatPrice(book.price)}</p>}
        {unavailable && (
          <p>Книга недоступна. Удалите её, чтобы оформить заказ.</p>
        )}
      </div>
      <div>
        <label htmlFor={`quantity-${line.productId}`}>
          Количество<span className={styles.visuallyHidden}>: {label}</span>
        </label>{' '}
        <select
          id={`quantity-${line.productId}`}
          value={line.quantity}
          onChange={(event) =>
            setQuantity(line.productId, Number(event.target.value))
          }
        >
          {Array.from({ length: 10 }, (_, index) => (
            <option
              key={index + 1}
              value={index + 1}
              disabled={unavailable && index + 1 > line.quantity}
            >
              {index + 1}
            </option>
          ))}
        </select>
        {book && <p>Сумма: {formatPrice(book.price * line.quantity)}</p>}
        <button
          type="button"
          onClick={() => remove(line.productId)}
          aria-label={`Удалить: ${label}`}
        >
          Удалить
        </button>
      </div>
    </article>
  );
}
