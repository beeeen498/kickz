"use client";

import {
  startTransition,
  useEffect,
  useMemo,
  useOptimistic,
  useState,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  hasActiveFilters,
  parseStoreQuery,
  storeLimits,
  storePage,
  storeQueryString,
  type StoreQuery,
} from "@/lib/storeQuery";
import { shoes } from "@/data/shoes";
import { LuSlidersHorizontal } from "react-icons/lu";
import ShoeCard from "@/components/shared/ShoeCard/ShoeCard";
import ShoeCardSkeleton from "@/components/shared/ShoeCard/ShoeCardSkeleton";
import styles from "./StoreGrid.module.scss";

// checked against the shop's data, so a URL can only ask for what exists
const LIMITS = storeLimits(shoes);

const StoreTitle = () => (
  <div>
    <h1 className={styles.title}>All Shoes</h1>
    <p className={styles.subtitle}>Browse the full collection.</p>
  </div>
);

const SkeletonCards = () =>
  Array.from({ length: 6 }).map((_, i) => <ShoeCardSkeleton key={i} />);

/** Shown until the store can read the URL (the page's Suspense fallback). */
export const StoreGridSkeleton = () => (
  <section className={styles.storeSection}>
    <div className={styles.header}>
      <div className={styles.headerTop}>
        <StoreTitle />
      </div>
    </div>
    <div className={styles.content}>
      <div className={styles.grid}>
        <SkeletonCards />
      </div>
    </div>
  </section>
);

const StoreGrid = () => {
  const [loading, setLoading] = useState(true);

  // ─── Brief loading state for initial render ──────────
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // ─── Page and filters come from the URL (#27) ───────
  // so Back, reload and shared links keep them
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const urlQuery = useMemo(
    () => parseStoreQuery(searchParams, LIMITS),
    [searchParams],
  );
  // updating the URL is a navigation that finishes a moment later; until then
  // show the new values at once, or a ticked box would untick for a moment
  // and the price slider would jump back while dragging
  const [query, showQuery] = useOptimistic(urlQuery);
  // open the filter panel when filters are already on (after a reload or from
  // a shared link), so the visitor sees why fewer shoes are shown
  const [filtersOpen, setFiltersOpen] = useState(() =>
    hasActiveFilters(urlQuery, LIMITS),
  );
  const { brands: selectedBrands, maxPrice: priceRange } = query;
  const { brands, minPrice, maxPrice } = LIMITS;

  const {
    items: paginatedShoes,
    page: currentPage,
    totalPages,
  } = storePage(shoes, query);

  // "push" adds a Back step (page numbers); "replace" changes the URL without
  // one (filters: Back leaves the store in one step, ADR 0002)
  const update = (changes: Partial<StoreQuery>, mode: "push" | "replace") => {
    const next = { ...query, ...changes };
    // scroll to top only when the page really changes
    if (next.page !== currentPage)
      window.scrollTo({ top: 0, behavior: "smooth" });
    const queryString = storeQueryString(next, LIMITS);
    startTransition(() => {
      showQuery(next);
      router[mode](queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    });
  };

  const goToPage = (page: number) => update({ page }, "push");

  // ─── Toggle brand filter (back to page 1) ──────────
  const toggleBrand = (brand: string) => {
    const brands = selectedBrands.includes(brand)
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand];
    update({ brands, page: 1 }, "replace");
  };

  // ─── Clear every filter (back to page 1, no Back step) ──
  const clearFilters = () =>
    update({ brands: [], maxPrice: LIMITS.maxPrice, page: 1 }, "replace");

  // ─── Price filter (back to page 1) ─────────────────
  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    update({ maxPrice: Number(e.target.value), page: 1 }, "replace");
  };

  return (
    <section className={styles.storeSection}>
      {/* ─── Header ──────────────────────────────── */}
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <StoreTitle />
          <button
            className={styles.filterToggle}
            onClick={() => setFiltersOpen((prev) => !prev)}
          >
            <LuSlidersHorizontal size={20} />
            <span>Filters</span>
          </button>
        </div>
      </div>

      <div className={styles.content}>
        {filtersOpen && (
          <aside className={styles.filters}>
            {/* ─── Brand filter ──────────────────────── */}
            <div className={styles.filterGroup}>
              {/* heading and "Clear filters" share a line, so showing or
                  hiding the button doesn't move the list below */}
              <div className={styles.filterHeading}>
                <h3 className={styles.filterTitle}>Brand</h3>
                {hasActiveFilters(query, LIMITS) && (
                  <button
                    className={styles.clearFilters}
                    onClick={clearFilters}
                  >
                    Clear filters
                  </button>
                )}
              </div>
              <div className={styles.brandList}>
                {brands.map((brand) => (
                  <label key={brand} className={styles.brandItem}>
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className={styles.checkbox}
                    />
                    <span className={styles.brandName}>{brand}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* ─── Price filter ──────────────────────── */}
            <div className={styles.filterGroup}>
              <h3 className={styles.filterTitle}>Max Price</h3>
              <input
                type="range"
                min={minPrice}
                max={maxPrice}
                value={priceRange}
                onChange={handlePriceChange}
                className={styles.priceSlider}
              />
              <div className={styles.priceLabels}>
                <span>${minPrice}</span>
                <span>${priceRange}</span>
              </div>
            </div>
          </aside>
        )}

        {/* ─── Shoe grid ───────────────────────────── */}
        <div className={styles.grid}>
          {loading ? (
            <SkeletonCards />
          ) : paginatedShoes.length > 0 ? (
            paginatedShoes.map((shoe) => <ShoeCard key={shoe.id} shoe={shoe} />)
          ) : (
            <p className={styles.noResults}>No shoes match your filters.</p>
          )}
        </div>
      </div>

      {/* ─── Pagination ──────────────────────────── */}
      {!loading && totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            className={styles.pageBtn}
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Prev
          </button>

          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              className={`${styles.pageBtn} ${currentPage === i + 1 ? styles.active : ""}`}
              onClick={() => goToPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}

          <button
            className={styles.pageBtn}
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
};

export default StoreGrid;
