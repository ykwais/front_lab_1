import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { books, genres } from '../../app/catalog';
import { useCart } from '../../app/CartProvider';
import { filterBooks } from '../../domain/catalog';
import type { CatalogFilters } from '../../domain/catalog';
import {
  parseCatalogParams,
  serializeCatalogParams,
} from '../../domain/catalogParams';
import { BookCard } from '../components/BookCard';
import { CatalogFiltersPanel } from '../components/CatalogFilters';
import styles from './CatalogPage.module.css';

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const filters = parseCatalogParams(params, genres);
  const results = filterBooks(books, filters);
  const { error } = useCart();
  useEffect(() => {
    document.title = 'Каталог — ykwaishop';
  }, []);
  function update(changes: Partial<CatalogFilters>) {
    setParams(serializeCatalogParams({ ...filters, ...changes }));
  }
  return (
    <>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>КНИГИ ДЛЯ ВАШИХ ИСТОРИЙ</p>
        <h1>Истории начинаются здесь.</h1>
        <p>Классика, фантастика и книги, к которым хочется вернуться.</p>
      </div>
      <CatalogFiltersPanel filters={filters} genres={genres} update={update} />
      {error && <p role="alert">{error}</p>}
      <div className={styles.heading}>
        <div>
          <h2>Каталог книг</h2>
          <p aria-live="polite">Найдено книг: {results.length}</p>
        </div>
      </div>
      {results.length === 0 ? (
        <div>
          <p>По вашему запросу книг не найдено.</p>
          <button
            type="button"
            onClick={() => setParams(new URLSearchParams())}
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {results.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </>
  );
}
