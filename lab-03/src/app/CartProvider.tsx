import { createContext, useCallback, useContext, useReducer } from 'react';
import type { ReactNode } from 'react';
import { CartService } from '../application/services/CartService';
import type { CartLine } from '../domain/models';
import { LocalCartRepository } from '../infrastructure/storage/localStorage';
import { books } from './catalog';

interface CartContextValue {
  cart: CartLine[];
  add: (productId: string, quantity: number) => boolean;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clearAfterCheckout: () => void;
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
      try {
        const service = new CartService(
          new LocalCartRepository(window.localStorage),
          books,
        );
        const next = service.setQuantity(state.cart, productId, total);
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

  const setQuantity = useCallback(
    (productId: string, quantity: number) => {
      try {
        const service = new CartService(
          new LocalCartRepository(window.localStorage),
          books,
        );
        const next = service.setQuantity(state.cart, productId, quantity);
        dispatch({ cart: next, error: '' });
      } catch {
        dispatch({
          cart: state.cart,
          error: 'Не удалось сохранить корзину в браузере.',
        });
      }
    },
    [state.cart],
  );

  const remove = useCallback(
    (productId: string) => {
      try {
        const service = new CartService(
          new LocalCartRepository(window.localStorage),
          books,
        );
        const next = service.remove(state.cart, productId);
        dispatch({ cart: next, error: '' });
      } catch {
        dispatch({
          cart: state.cart,
          error: 'Не удалось сохранить корзину в браузере.',
        });
      }
    },
    [state.cart],
  );

  const clearAfterCheckout = useCallback(() => {
    dispatch({ cart: [], error: '' });
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart: state.cart,
        add,
        setQuantity,
        remove,
        clearAfterCheckout,
        error: state.error,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('CartProvider отсутствует');
  return context;
}
