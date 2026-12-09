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
        <span className={styles.coverGenre}>{book.genre}</span>
        <span className={styles.coverTitle}>{book.title}</span>
        <span className={styles.coverAuthor}>{book.author}</span>
      </div>
      <p className={styles.genre}>{book.genre}</p>
      <h2>
        <Link to={`/product/${encodeURIComponent(book.id)}`}>{book.title}</Link>
      </h2>
      <p className={styles.author}>{book.author}</p>
      <p className={styles.price}>
        <strong>{formatPrice(book.price)}</strong>{' '}
        {book.oldPrice !== undefined && <del>{formatPrice(book.oldPrice)}</del>}
      </p>
      <p className={styles.rating}>
        ★ {book.rating.toFixed(1)} <span>/ 5</span>
      </p>
      {book.inStock ? (
        <button type="button" onClick={() => add(book.id, 1)}>
          В корзину
        </button>
      ) : (
        <p className={styles.unavailable}>Нет в наличии</p>
      )}
    </article>
  );
}
