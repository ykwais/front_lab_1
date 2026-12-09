// Цены выражены в целых копейках.
export interface Book {
  id: string;
  title: string;
  author: string;
  genre: string;
  price: number;
  oldPrice?: number;
  rating: number;
  year: number;
  pages: number;
  description: string;
  inStock: boolean;
}
export interface CartLine {
  productId: string;
  quantity: number;
}
export type PersistedCart = CartLine[];
export type Customer = {
  name: string;
  email: string;
  phone: string;
  comment: string;
} & (
  | { delivery: 'pickup' }
  | { delivery: 'delivery'; city: string; address: string }
);
export interface OrderLine {
  title: string;
  author: string;
  unitPrice: number;
  quantity: number;
}
export interface Order {
  id: string;
  createdAt: string;
  customer: Customer;
  lines: OrderLine[];
  total: number;
}
