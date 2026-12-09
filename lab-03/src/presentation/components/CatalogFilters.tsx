import type { CatalogFilters, Sort } from '../../domain/catalog';
import { useState } from 'react';
import styles from './CatalogFilters.module.css';

interface Props {
  filters: CatalogFilters;
  genres: readonly string[];
  update: (changes: Partial<CatalogFilters>) => void;
}

function priceInput(value: string): number | undefined {
  value = value.replace(',', '.');
  if (!value || !/^\d+(?:\.\d{1,2})?$/.test(value)) return undefined;
  const result = Math.round(Number(value) * 100);
  return Number.isSafeInteger(result) ? result : undefined;
}

function PriceField({
  id,
  label,
  value,
  onCommit,
}: {
  id: string;
  label: string;
  value: number | undefined;
  onCommit: (value: number | undefined) => void;
}) {
  const [draft, setDraft] = useState(
    value === undefined ? '' : String(value / 100),
  );
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          const parsed = priceInput(draft);
          setDraft(parsed === undefined ? '' : String(parsed / 100));
          onCommit(parsed);
        }}
      />
    </>
  );
}

function isSort(value: string): value is Sort {
  return ['title', 'price-asc', 'price-desc', 'rating', 'year'].includes(value);
}

export function CatalogFiltersPanel({ filters, genres, update }: Props) {
  return (
    <section className={styles.filters} aria-label="Фильтры каталога">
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
        <PriceField
          key={`min-${filters.minPrice}`}
          id="min-price"
          label="Цена от, ₽"
          value={filters.minPrice}
          onCommit={(minPrice) => update({ minPrice })}
        />
        <PriceField
          key={`max-${filters.maxPrice}`}
          id="max-price"
          label="Цена до, ₽"
          value={filters.maxPrice}
          onCommit={(maxPrice) => update({ maxPrice })}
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
