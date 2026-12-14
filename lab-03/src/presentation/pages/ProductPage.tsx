import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { books } from '../../app/catalog';
import { useCart } from '../../app/CartProvider';
import { discountPercent } from '../../domain/catalog';
import { formatPrice } from '../format';

export function ProductPage() {
  const { id } = useParams();
  const book = books.find((item) => item.id === id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { add, error } = useCart();
  useEffect(() => {
    document.title = book
      ? `${book.title} — ykwaishop`
      : 'Книга не найдена — ykwaishop';
  }, [book]);
  if (!book)
    return (
      <>
        <h1>Книга не найдена</h1>
        <Link to="/">Вернуться в каталог</Link>
      </>
    );
  const discount = discountPercent(book.price, book.oldPrice);
  return (
    <article>
      <p>
        <Link to="/">← В каталог</Link>
      </p>
      <h1>{book.title}</h1>
      <p>Автор: {book.author}</p>
      <p>Жанр: {book.genre}</p>
      <p>{book.description}</p>
      <p>
        Год издания: {book.year} · Страниц: {book.pages} · Рейтинг:{' '}
        {book.rating.toFixed(1)} / 5
      </p>
      <p>
        <strong>{formatPrice(book.price)}</strong>{' '}
        {book.oldPrice !== undefined && <del>{formatPrice(book.oldPrice)}</del>}
        {discount > 0 && ` · Скидка ${discount}%`}
      </p>
      {book.inStock ? (
        <div>
          <label htmlFor="quantity">Количество</label>{' '}
          <select
            id="quantity"
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
          >
            {Array.from({ length: 10 }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                {index + 1}
              </option>
            ))}
          </select>{' '}
          <button
            type="button"
            onClick={() => setAdded(add(book.id, quantity))}
          >
            Добавить в корзину
          </button>
          {added && !error && <p role="status">Книга добавлена в корзину.</p>}
          {error && <p role="alert">{error}</p>}
        </div>
      ) : (
        <p>Нет в наличии. Добавление в корзину недоступно.</p>
      )}
    </article>
  );
}
