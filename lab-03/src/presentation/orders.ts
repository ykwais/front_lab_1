import { LocalOrderRepository } from '../infrastructure/storage/localStorage';
import type { Order } from '../domain/models';

export function readOrders(): Order[] {
  try {
    return new LocalOrderRepository(window.localStorage).read();
  } catch {
    return [];
  }
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(iso));
}
