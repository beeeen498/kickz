import { expect, it, vi } from "vitest";
import { shoes } from "@/data/shoes";

// The cart saves itself in the browser's storage (zustand reads
// window.localStorage). Node has no window, so the save step switches itself
// off in the other cart tests; here an in-memory stand-in is put in place
// first, then the cart is loaded (its own file, so the other tests keep a
// cart without storage).

it("saves only the items in the browser, not whether the drawer is open", async () => {
  const saved = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    },
  });
  const { default: useCartStore } = await import("./useCartStore");

  useCartStore.getState().addItem(shoes[0], 42);
  useCartStore.getState().openCart();

  const stored = JSON.parse(saved.get("kickz-cart") ?? "null");
  expect(stored.state).toEqual({ items: useCartStore.getState().items });
  expect(stored.state).not.toHaveProperty("isOpen");
  vi.unstubAllGlobals();
});
