import type { CatalogFilters, Sort } from './catalog';

function parseSort(value: string | null): Sort {
  switch (value) {
    case 'price-asc':
    case 'price-desc':
    case 'rating':
    case 'year':
      return value;
    default:
      return 'title';
  }
}

function parsePrice(value: string | null): number | undefined {
  if (!value || !/^\d+(?:\.\d{1,2})?$/.test(value)) return undefined;
  const kopecks = Math.round(Number(value) * 100);
  return Number.isSafeInteger(kopecks) ? kopecks : undefined;
}

export function parseCatalogParams(
  params: URLSearchParams,
  genres: readonly string[],
): CatalogFilters {
  return {
    query: params.get('q') ?? '',
    genres: [
      ...new Set(
        params.getAll('genre').filter((genre) => genres.includes(genre)),
      ),
    ],
    minPrice: parsePrice(params.get('min')),
    maxPrice: parsePrice(params.get('max')),
    inStock: params.get('stock') === '1',
    sort: parseSort(params.get('sort')),
  };
}

export function serializeCatalogParams(
  filters: CatalogFilters,
): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query) params.set('q', filters.query);
  filters.genres.forEach((genre) => params.append('genre', genre));
  if (filters.minPrice !== undefined)
    params.set('min', String(filters.minPrice / 100));
  if (filters.maxPrice !== undefined)
    params.set('max', String(filters.maxPrice / 100));
  if (filters.inStock) params.set('stock', '1');
  if (filters.sort !== 'title') params.set('sort', filters.sort);
  return params;
}
