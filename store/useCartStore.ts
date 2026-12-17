import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ShoeType } from "@/types";

// ─── Cart item — shoe + selected size + quantity ─────────
export interface CartItem {
  shoe: ShoeType;
  size: number;
  quantity: number;
}

// ─── Totals (one place for the cart icons, drawer and checkout) ──
/** How many shoes are in the cart, counting quantities. */
export const cartCount = (items: readonly CartItem[]) =>
  items.reduce((sum, item) => sum + item.quantity, 0);

/** The price of everything in the cart. */
export const cartTotal = (items: readonly CartItem[]) =>
  items.reduce((sum, item) => sum + item.shoe.price * item.quantity, 0);

// ─── Store shape ─────────────────────────────────────────
interface CartState {
  items: CartItem[];
  isOpen: boolean;

  // actions
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (shoe: ShoeType, size: number) => void;
  removeItem: (shoeId: string, size: number) => void;
  updateQuantity: (shoeId: string, size: number, quantity: number) => void;
  clearCart: () => void;
}

// ─── Store ───────────────────────────────────────────────
const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,

      // ─── Drawer controls ────────────────────────────────
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      // ─── Add item — if same shoe + size exists, increase quantity ──
      addItem: (shoe, size) =>
        set((state) => {
          const existing = state.items.find(
            (item) => item.shoe.id === shoe.id && item.size === size,
          );

          if (existing) {
            return {
              items: state.items.map((item) =>
                item.shoe.id === shoe.id && item.size === size
                  ? { ...item, quantity: item.quantity + 1 }
                  : item,
              ),
            };
          }

          return { items: [...state.items, { shoe, size, quantity: 1 }] };
        }),

      // ─── Remove item by shoe id + size ──────────────────
      removeItem: (shoeId, size) =>
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.shoe.id === shoeId && item.size === size),
          ),
        })),

      // ─── Update quantity — remove if quantity hits 0 ────
      updateQuantity: (shoeId, size, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (item) => !(item.shoe.id === shoeId && item.size === size),
              ),
            };
          }

          return {
            items: state.items.map((item) =>
              item.shoe.id === shoeId && item.size === size
                ? { ...item, quantity }
                : item,
            ),
          };
        }),

      // ─── Clear everything ───────────────────────────────
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "kickz-cart",
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export default useCartStore;
