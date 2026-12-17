// The store's page and filters, kept in the URL (#27, ADR 0002), e.g.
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

  // the upper limit depends on how many shoes the filters leave: see storePage
  const page = wholeNumber(params.get("page"));

  return { brands, maxPrice, page: page !== null && page >= 1 ? page : 1 };
}

/** True when a brand or a lower max price is chosen. */
export function hasActiveFilters(query: StoreQuery, limits: StoreLimits) {
  return query.brands.length > 0 || query.maxPrice !== limits.maxPrice;
}

/**
 * The query string for a store state, without default values ("" when all are
 * default). Brands are sorted, so the same filters always give the same URL.
 */
export function storeQueryString(query: StoreQuery, limits: StoreLimits) {
  const params = new URLSearchParams();
  for (const brand of [...query.brands].sort()) params.append("brand", brand);
  if (query.maxPrice !== limits.maxPrice)
    params.set("max", String(query.maxPrice));
  if (query.page !== 1) params.set("page", String(query.page));
  return params.toString();
}

/** What the filters and pages work on: anything with a brand and a price. */
interface Filterable {
  brand: string;
  price: number;
}

export const SHOES_PER_PAGE = 12;

/** The brands and price range a URL is checked against. */
export function storeLimits(items: readonly Filterable[]): StoreLimits {
  const prices = items.map((item) => item.price);
  return {
    brands: [...new Set(items.map((item) => item.brand))].sort(),
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
  };
}

/**
 * The items one store page shows. A page past the end (an old link, or fewer
 * items after filtering) shows page 1.
 */
export function storePage<T extends Filterable>(
  items: readonly T[],
  query: StoreQuery,
  perPage = SHOES_PER_PAGE,
) {
  const matching = items.filter(
    (item) =>
      (query.brands.length === 0 || query.brands.includes(item.brand)) &&
      item.price <= query.maxPrice,
  );
  const totalPages = Math.ceil(matching.length / perPage);
  const page = query.page <= totalPages ? query.page : 1;
  return {
    items: matching.slice((page - 1) * perPage, page * perPage),
    page,
    totalPages,
  };
}
