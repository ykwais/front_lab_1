import { describe, expect, it } from 'vitest';
import { parseCatalogParams, serializeCatalogParams } from './catalogParams';

describe('параметры каталога', () => {
  const genres = ['Роман', 'Фантастика'];

  it('восстанавливает и сохраняет фильтры', () => {
    const params = new URLSearchParams(
      'q=книга&genre=Роман&genre=Фантастика&min=125.50&max=300&stock=1&sort=price-desc',
    );
    const filters = parseCatalogParams(params, genres);
    expect(filters).toEqual({
      query: 'книга',
      genres,
      minPrice: 12550,
      maxPrice: 30000,
      inStock: true,
      sort: 'price-desc',
    });
    expect(parseCatalogParams(serializeCatalogParams(filters), genres)).toEqual(
      filters,
    );
  });

  it('игнорирует неизвестные жанры, сортировки и неверные цены', () => {
    const params = new URLSearchParams(
      'genre=другое&min=-1&max=1e9&sort=unknown',
    );
    expect(parseCatalogParams(params, genres)).toEqual({
      query: '',
      genres: [],
      minPrice: undefined,
      maxPrice: undefined,
      inStock: false,
      sort: 'title',
    });
  });
});
