import { createContext, useCallback, useContext, useReducer } from 'react';
import type { ReactNode } from 'react';
import { changeQuantity } from '../domain/cart';
import type { CartLine } from '../domain/models';
import { LocalCartRepository } from '../infrastructure/storage/localStorage';
import { books } from './catalog';

interface CartContextValue {
  cart: CartLine[];
  add: (productId: string, quantity: number) => boolean;
  error: string;
}

const CartContext = createContext<CartContextValue | null>(null);
function readCart(): CartLine[] {
  try {
    return new LocalCartRepository(window.localStorage).read();
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    (
      _state: { cart: CartLine[]; error: string },
      next: { cart: CartLine[]; error: string },
    ) => next,
    undefined,
    () => ({ cart: readCart(), error: '' }),
  );

  const add = useCallback(
    (productId: string, quantity: number): boolean => {
      const current =
        state.cart.find((line) => line.productId === productId)?.quantity ?? 0;
      const total = current + quantity;
      if (total > 10) {
        dispatch({
          cart: state.cart,
          error: 'В корзине может быть не более 10 экземпляров одной книги.',
        });
        return false;
      }
      const next = changeQuantity(state.cart, productId, total, books);
      try {
        new LocalCartRepository(window.localStorage).write(next);
        dispatch({ cart: next, error: '' });
        return true;
      } catch {
        dispatch({
          cart: state.cart,
          error: 'Не удалось сохранить корзину в браузере.',
        });
        return false;
      }
    },
    [state.cart],
  );

  return (
    <CartContext.Provider value={{ cart: state.cart, add, error: state.error }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('CartProvider отсутствует');
  return context;
}
