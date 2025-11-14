import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MenuItem } from '../types';

interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  restaurantId: string | null;
  addItem: (menuItem: MenuItem, restaurantId: string) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      restaurantId: null,
      addItem: (menuItem, restaurantId) => {
        const state = get();
        if (state.restaurantId && state.restaurantId !== restaurantId) {
          // Clear cart if switching restaurants
          set({ items: [{ menuItem, quantity: 1 }], restaurantId });
        } else {
          const existingItem = state.items.find(
            (item) => item.menuItem.id === menuItem.id,
          );
          if (existingItem) {
            set({
              items: state.items.map((item) =>
                item.menuItem.id === menuItem.id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item,
              ),
            });
          } else {
            set({
              items: [...state.items, { menuItem, quantity: 1 }],
              restaurantId: state.restaurantId || restaurantId,
            });
          }
        }
      },
      removeItem: (menuItemId) => {
        set({
          items: get().items.filter((item) => item.menuItem.id !== menuItemId),
        });
      },
      updateQuantity: (menuItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(menuItemId);
        } else {
          set({
            items: get().items.map((item) =>
              item.menuItem.id === menuItemId
                ? { ...item, quantity }
                : item,
            ),
          });
        }
      },
      clearCart: () => set({ items: [], restaurantId: null }),
      getTotal: () => {
        return get().items.reduce(
          (total, item) => total + Number(item.menuItem.price) * item.quantity,
          0,
        );
      },
      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
    },
  ),
);

