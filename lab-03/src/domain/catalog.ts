import type { Book } from './models';

export type Sort = 'title' | 'price-asc' | 'price-desc' | 'rating' | 'year';
export interface CatalogFilters {
  query: string;
  genres: string[];
  minPrice?: number;
  maxPrice?: number;
  inStock: boolean;
  sort: Sort;
}
const comparators: Record<Sort, (a: Book, b: Book) => number> = {
  title: (a, b) => a.title.localeCompare(b.title, 'ru'),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  year: (a, b) => b.year - a.year,
};
export function filterBooks(
  books: readonly Book[],
  filters: CatalogFilters,
): Book[] {
  const query = filters.query.trim().toLocaleLowerCase('ru');
  return books
    .filter(
      (book) =>
        (book.title.toLocaleLowerCase('ru').includes(query) ||
          book.author.toLocaleLowerCase('ru').includes(query)) &&
        (!filters.genres.length || filters.genres.includes(book.genre)) &&
        (filters.minPrice === undefined || book.price >= filters.minPrice) &&
        (filters.maxPrice === undefined || book.price <= filters.maxPrice) &&
        (!filters.inStock || book.inStock),
    )
    .sort(
      (a, b) => comparators[filters.sort](a, b) || a.id.localeCompare(b.id),
    );
}
export function discountPercent(price: number, oldPrice?: number): number {
  return oldPrice !== undefined && oldPrice > price
    ? Math.round(((oldPrice - price) * 100) / oldPrice)
    : 0;
}
