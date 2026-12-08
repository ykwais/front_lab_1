import { Link } from 'react-router-dom';
import type { Book } from '../../domain/models';
import { useCart } from '../../app/CartProvider';
import { formatPrice } from '../format';
import styles from './BookCard.module.css';

export function BookCard({ book }: { book: Book }) {
  const { add } = useCart();
  return (
    <article className={styles.card}>
      <div className={styles.cover} aria-hidden="true">
        {book.title}
      </div>
      <h2>
        <Link to={`/product/${encodeURIComponent(book.id)}`}>{book.title}</Link>
      </h2>
      <p>{book.author}</p>
      <p>
        <strong>{formatPrice(book.price)}</strong>{' '}
        {book.oldPrice !== undefined && <del>{formatPrice(book.oldPrice)}</del>}
      </p>
      <p>Рейтинг: {book.rating.toFixed(1)} / 5</p>
      {book.inStock ? (
        <button type="button" onClick={() => add(book.id, 1)}>
          В корзину
        </button>
      ) : (
        <p>Нет в наличии</p>
      )}
    </article>
  );
}
