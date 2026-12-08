import type { Book, CartLine } from './models';

export function changeQuantity(
  cart: readonly CartLine[],
  productId: string,
  quantity: number,
  books: readonly Book[],
): CartLine[] {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10)
    return [...cart];
  const existing = cart.find((line) => line.productId === productId);
  const book = books.find((item) => item.id === productId);
  if ((!book || !book.inStock) && (!existing || quantity > existing.quantity))
    return [...cart];
  return existing
    ? cart.map((line) =>
        line.productId === productId ? { ...line, quantity } : line,
      )
    : [...cart, { productId, quantity }];
}
export function calculateCart(
  cart: readonly CartLine[],
  books: readonly Book[],
) {
  return cart.reduce(
    (result, line) => {
      const book = books.find((item) => item.id === line.productId);
      result.items += line.quantity;
      if (!book || !book.inStock) result.canCheckout = false;
      if (book) {
        result.total += book.price * line.quantity;
        result.beforeDiscount +=
          Math.max(book.price, book.oldPrice ?? book.price) * line.quantity;
        result.discount = result.beforeDiscount - result.total;
      }
      return result;
    },
    {
      items: 0,
      beforeDiscount: 0,
      discount: 0,
      total: 0,
      canCheckout: cart.length > 0,
    },
  );
}
