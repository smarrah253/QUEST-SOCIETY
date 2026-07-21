import { create } from "zustand";

interface CartUiState {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

/**
 * Ephemeral drawer open/closed state only — actual cart contents are
 * server-persisted (see lib/cart/server.ts) and re-fetched via
 * revalidatePath after every mutation, so this store never holds item data.
 */
export const useCartUi = create<CartUiState>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),
}));
