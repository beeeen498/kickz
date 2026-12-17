import { describe, expect, it } from "vitest";
import {
  hasActiveFilters,
  parseStoreQuery,
  storeLimits,
  storePage,
  storeQueryString,
  type StoreQuery,
} from "./storeQuery";

const items = [
  { brand: "Nike", price: 100 },
  { brand: "Puma", price: 70 },
  { brand: "Nike", price: 220 },
  { brand: "Asics", price: 150 },
];
const limits = storeLimits(items);
const all: StoreQuery = { brands: [], maxPrice: 220, page: 1 };
const parse = (query: string) =>
  parseStoreQuery(new URLSearchParams(query), limits);

describe("storeLimits", () => {
  it("lists each brand once, sorted, and the price range", () => {
    expect(limits).toEqual({
      brands: ["Asics", "Nike", "Puma"],
      minPrice: 70,
      maxPrice: 220,
    });
  });
});

describe("parseStoreQuery", () => {
  it("reads brands, max price and page", () => {
    expect(parse("brand=Nike&brand=Puma&max=150&page=2")).toEqual({
      brands: ["Nike", "Puma"],
      maxPrice: 150,
      page: 2,
    });
  });

  it("gives the defaults for an empty URL", () => {
    expect(parse("")).toEqual(all);
  });

  it("drops unknown and repeated brands", () => {
    expect(parse("brand=Fake&brand=Nike&brand=Nike").brands).toEqual(["Nike"]);
  });

  it.each([
    ["abc", "not a number"],
    ["69", "below the cheapest shoe"],
    ["221", "above the most expensive"],
    ["150.5", "not whole"],
    ["-100", "negative"],
  ])("falls back to the highest price for max=%s (%s)", (max) => {
    expect(parse(`max=${max}`).maxPrice).toBe(220);
  });

  it("accepts the lowest and highest price themselves", () => {
    expect(parse("max=70").maxPrice).toBe(70);
    expect(parse("max=220").maxPrice).toBe(220);
  });

  it.each(["0", "-1", "abc", "1.5"])(
    "falls back to page 1 for page=%s",
    (page) => {
      expect(parse(`page=${page}`).page).toBe(1);
    },
  );
});

describe("storeQueryString", () => {
  it("leaves out default values", () => {
    expect(storeQueryString(all, limits)).toBe("");
  });

  it("sorts brands, so the same filters give the same URL", () => {
    expect(
      storeQueryString(
        { brands: ["Puma", "Nike"], maxPrice: 150, page: 2 },
        limits,
      ),
    ).toBe("brand=Nike&brand=Puma&max=150&page=2");
  });

  it("reads back what it wrote", () => {
    const query = { brands: ["Asics", "Nike"], maxPrice: 100, page: 3 };
    expect(parse(storeQueryString(query, limits))).toEqual(query);
  });
});

describe("hasActiveFilters", () => {
  it("is false with no brand and the highest price", () => {
    expect(hasActiveFilters(all, limits)).toBe(false);
  });

  it("is true with a brand or a lower price; the page doesn't count", () => {
    expect(hasActiveFilters({ ...all, brands: ["Nike"] }, limits)).toBe(true);
    expect(hasActiveFilters({ ...all, maxPrice: 150 }, limits)).toBe(true);
    expect(hasActiveFilters({ ...all, page: 2 }, limits)).toBe(false);
  });
});

describe("storePage", () => {
  it("filters by brand and max price", () => {
    const { items: shown } = storePage(items, {
      brands: ["Nike"],
      maxPrice: 150,
      page: 1,
    });
    expect(shown).toEqual([{ brand: "Nike", price: 100 }]);
  });

  it("splits into pages", () => {
    const page2 = storePage(items, { ...all, page: 2 }, 3);
    expect(page2).toEqual({ items: [items[3]], page: 2, totalPages: 2 });
  });

  it("keeps the last page", () => {
    expect(storePage(items, { ...all, page: 2 }, 3).page).toBe(2);
  });

  it("includes a shoe priced exactly at the max price", () => {
    const { items: shown } = storePage(items, { ...all, maxPrice: 150 });
    expect(shown).toContainEqual({ brand: "Asics", price: 150 });
  });

  it("shows 12 shoes per page by default", () => {
    const many = Array.from({ length: 13 }, () => ({
      brand: "Nike",
      price: 100,
    }));
    expect(storePage(many, all).items).toHaveLength(12);
    expect(storePage(many, all).totalPages).toBe(2);
  });

  it("shows page 1 for a page past the end", () => {
    const result = storePage(items, { ...all, page: 9 }, 3);
    expect(result.page).toBe(1);
    expect(result.items).toEqual(items.slice(0, 3));
  });

  it("has no pages when nothing matches", () => {
    expect(storePage(items, { ...all, maxPrice: 60 })).toEqual({
      items: [],
      page: 1,
      totalPages: 0,
    });
  });
});
