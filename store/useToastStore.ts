// ─── Toast notification store ────────────────────────────
import { create } from "zustand";

interface ToastState {
  message: string;
  isVisible: boolean;

  // actions
  showToast: (message: string) => void;
  hideToast: () => void;
}

const useToastStore = create<ToastState>((set) => ({
  message: "",
  isVisible: false,

  // ─── Show toast and auto-dismiss after 2.5s ─────────
  showToast: (message) => {
    set({ message, isVisible: true });

    setTimeout(() => {
      set({ isVisible: false });
    }, 2500);
  },

  // ─── Manually dismiss (swipe / click) ───────────────
  hideToast: () => set({ isVisible: false }),
}));

export default useToastStore;
