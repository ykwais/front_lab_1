import type { CatalogFilters, Sort } from '../../domain/catalog';

interface Props {
  filters: CatalogFilters;
  genres: readonly string[];
  update: (changes: Partial<CatalogFilters>) => void;
}

function priceInput(value: string): number | undefined {
  if (!value || !/^\d+(?:\.\d{1,2})?$/.test(value)) return undefined;
  const result = Math.round(Number(value) * 100);
  return Number.isSafeInteger(result) ? result : undefined;
}

function isSort(value: string): value is Sort {
  return ['title', 'price-asc', 'price-desc', 'rating', 'year'].includes(value);
}

export function CatalogFiltersPanel({ filters, genres, update }: Props) {
  return (
    <section aria-label="Фильтры каталога">
      <label htmlFor="search">Поиск по названию или автору</label>
      <input
        id="search"
        type="search"
        value={filters.query}
        onChange={(event) => update({ query: event.target.value })}
      />
      <fieldset>
        <legend>Жанры</legend>
        {genres.map((genre) => (
          <label key={genre}>
            <input
              type="checkbox"
              checked={filters.genres.includes(genre)}
              onChange={(event) =>
                update({
                  genres: event.target.checked
                    ? [...filters.genres, genre]
                    : filters.genres.filter((item) => item !== genre),
                })
              }
            />
            {genre}
          </label>
        ))}
      </fieldset>
      <div>
        <label htmlFor="min-price">Цена от, ₽</label>
        <input
          id="min-price"
          type="number"
          min="0"
          step="0.01"
          value={filters.minPrice === undefined ? '' : filters.minPrice / 100}
          onChange={(event) =>
            update({ minPrice: priceInput(event.target.value) })
          }
        />
        <label htmlFor="max-price">Цена до, ₽</label>
        <input
          id="max-price"
          type="number"
          min="0"
          step="0.01"
          value={filters.maxPrice === undefined ? '' : filters.maxPrice / 100}
          onChange={(event) =>
            update({ maxPrice: priceInput(event.target.value) })
          }
        />
      </div>
      <label>
        <input
          type="checkbox"
          checked={filters.inStock}
          onChange={(event) => update({ inStock: event.target.checked })}
        />{' '}
        Только в наличии
      </label>
      <label htmlFor="sort">Сортировка</label>
      <select
        id="sort"
        value={filters.sort}
        onChange={(event) => {
          if (isSort(event.target.value)) update({ sort: event.target.value });
        }}
      >
        <option value="title">По названию</option>
        <option value="price-asc">Сначала дешевле</option>
        <option value="price-desc">Сначала дороже</option>
        <option value="rating">По рейтингу</option>
        <option value="year">По году</option>
      </select>
    </section>
  );
}
