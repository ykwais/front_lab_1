import { JsonCatalogRepository } from '../infrastructure/catalog/JsonCatalogRepository';

export const books = new JsonCatalogRepository().getAll();
export const genres = [...new Set(books.map((book) => book.genre))].sort();
