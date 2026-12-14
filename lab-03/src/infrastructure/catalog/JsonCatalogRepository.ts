import books from '../../data/books.json';
import type { CatalogRepository } from '../../application/ports/repositories';
import type { Book } from '../../domain/models';

export class JsonCatalogRepository implements CatalogRepository {
  getAll(): readonly Book[] {
    return books;
  }
}
