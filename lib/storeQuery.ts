// The store's page and filters, kept in the URL (#27), e.g.
// /store?brand=Nike&brand=Puma&max=150&page=2
// Values from the URL are outside input: anything unknown or out of range
// falls back to the default (no brand filter, highest price, page 1).

export interface StoreQuery {
  brands: string[];
  maxPrice: number;
  page: number;
}

/** What the URL is checked against: the brands and prices in the shop. */
export interface StoreLimits {
  brands: readonly string[];
  minPrice: number;
  maxPrice: number;
}

/** Anything with `get` and `getAll`, like URLSearchParams or Next's useSearchParams(). */
interface QueryParams {
  get(name: string): string | null;
  getAll(name: string): string[];
}

const wholeNumber = (value: string | null) =>
  value !== null && /^\d+$/.test(value) ? Number(value) : null;

export function parseStoreQuery(
  params: QueryParams,
  limits: StoreLimits,
): StoreQuery {
  const brands = [...new Set(params.getAll("brand"))].filter((brand) =>
    limits.brands.includes(brand),
  );

  const max = wholeNumber(params.get("max"));
  const maxPrice =
    max !== null && max >= limits.minPrice && max <= limits.maxPrice
      ? max
      : limits.maxPrice;

  // the upper limit depends on how many shoes the filters leave: the store checks it
  const page = wholeNumber(params.get("page"));

  return { brands, maxPrice, page: page !== null && page >= 1 ? page : 1 };
}

/** The query string for a store state, without default values ("" when all are default). */
export function storeQueryString(query: StoreQuery, limits: StoreLimits) {
  const params = new URLSearchParams();
  for (const brand of query.brands) params.append("brand", brand);
  if (query.maxPrice !== limits.maxPrice)
    params.set("max", String(query.maxPrice));
  if (query.page !== 1) params.set("page", String(query.page));
  return params.toString();
}
