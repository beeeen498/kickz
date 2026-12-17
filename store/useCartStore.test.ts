import { beforeEach, describe, expect, it } from "vitest";
import { shoes } from "@/data/shoes";
import useCartStore, { cartCount, cartTotal } from "./useCartStore";

// looked up by id, so the names stay right if the shop's order changes
const shoe = (id: string) => {
  const found = shoes.find((s) => s.id === id);
  if (!found) throw new Error(`No shoe with id "${id}" in data/shoes`);
  return found;
};
const hawaii = shoe("hawaii");
const jordan = shoe("air-jordan");
const cart = () => useCartStore.getState();
const lines = () =>
  cart().items.map(({ shoe, size, quantity }) => [shoe.id, size, quantity]);

beforeEach(() => {
  useCartStore.setState({ items: [], isOpen: false });
});

describe("cart", () => {
  it("adds a shoe in a size", () => {
    cart().addItem(hawaii, 42);
    expect(lines()).toEqual([[hawaii.id, 42, 1]]);
  });

  it("adds up the same shoe in the same size; another size is its own line", () => {
    cart().addItem(hawaii, 42);
    cart().addItem(hawaii, 42);
    cart().addItem(hawaii, 43);
    cart().addItem(jordan, 42);
    expect(lines()).toEqual([
      [hawaii.id, 42, 2],
      [hawaii.id, 43, 1],
      [jordan.id, 42, 1],
    ]);
  });

  it("changes a quantity; 0 removes the line", () => {
    cart().addItem(hawaii, 42);
    cart().addItem(jordan, 42);
    cart().updateQuantity(hawaii.id, 42, 5);
    expect(lines()).toEqual([
      [hawaii.id, 42, 5],
      [jordan.id, 42, 1],
    ]);
    cart().updateQuantity(hawaii.id, 42, 0);
    expect(lines()).toEqual([[jordan.id, 42, 1]]);
  });

  it("removes only the line with that shoe and size", () => {
    cart().addItem(hawaii, 42);
    cart().addItem(hawaii, 43);
    cart().removeItem(hawaii.id, 42);
    expect(lines()).toEqual([[hawaii.id, 43, 1]]);
  });

  it("clears every line", () => {
    cart().addItem(hawaii, 42);
    cart().addItem(jordan, 44);
    cart().clearCart();
    expect(cart().items).toEqual([]);
  });

  it("opens, closes and toggles the drawer", () => {
    cart().openCart();
    expect(cart().isOpen).toBe(true);
    cart().closeCart();
    expect(cart().isOpen).toBe(false);
    cart().toggleCart();
    expect(cart().isOpen).toBe(true);
  });
});

describe("cart totals", () => {
  it("count quantities and add up prices", () => {
    cart().addItem(hawaii, 42);
    cart().addItem(hawaii, 42);
    cart().addItem(jordan, 44);
    expect(cartCount(cart().items)).toBe(3);
    expect(cartTotal(cart().items)).toBe(hawaii.price * 2 + jordan.price);
  });

  it("are 0 for an empty cart", () => {
    expect(cartCount([])).toBe(0);
    expect(cartTotal([])).toBe(0);
  });
});

describe("cart edge cases", () => {
  it("removes a line when the quantity goes below 0 too", () => {
    cart().addItem(hawaii, 42);
    cart().updateQuantity(hawaii.id, 42, -1);
    expect(cart().items).toEqual([]);
  });

  it("does nothing for a line that isn't in the cart", () => {
    cart().addItem(hawaii, 42);
    cart().updateQuantity(hawaii.id, 43, 5);
    cart().removeItem(jordan.id, 42);
    expect(lines()).toEqual([[hawaii.id, 42, 1]]);
  });
});
