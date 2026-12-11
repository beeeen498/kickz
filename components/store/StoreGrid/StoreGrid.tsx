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
  parseStoreQuery,
  storeQueryString,
  type StoreLimits,
  type StoreQuery,
} from "@/lib/storeQuery";
import { shoes } from "@/data/shoes";
import { LuSlidersHorizontal } from "react-icons/lu";
import ShoeCard from "@/components/shared/ShoeCard/ShoeCard";
import ShoeCardSkeleton from "@/components/shared/ShoeCard/ShoeCardSkeleton";
import styles from "./StoreGrid.module.scss";

const SHOES_PER_PAGE = 12;

// checked against the shop's data, so a URL can only ask for what exists
const brands = [...new Set(shoes.map((s) => s.brand))].sort();
const prices = shoes.map((s) => s.price);
const LIMITS: StoreLimits = {
  brands,
  minPrice: Math.min(...prices),
  maxPrice: Math.max(...prices),
};

const StoreGrid = () => {
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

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
  const { brands: selectedBrands, maxPrice: priceRange } = query;
  const { minPrice, maxPrice } = LIMITS;

  // push: Back undoes it; replace: no history entry (the price slider would
  // add one per pixel dragged)
  const update = (
    changes: Partial<StoreQuery>,
    history: "push" | "replace",
  ) => {
    const next = { ...query, ...changes };
    // scroll to top only when the page really changes
    if (next.page !== currentPage)
      window.scrollTo({ top: 0, behavior: "smooth" });
    const queryString = storeQueryString(next, LIMITS);
    startTransition(() => {
      showQuery(next);
      router[history](queryString ? `${pathname}?${queryString}` : pathname, {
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
    update({ brands, page: 1 }, "push");
  };

  // ─── Price filter (back to page 1) ─────────────────
  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    update({ maxPrice: Number(e.target.value), page: 1 }, "replace");
  };

  // ─── Filtered shoes ────────────────────────────────
  const filteredShoes = useMemo(() => {
    return shoes.filter((shoe) => {
      const matchesBrand =
        selectedBrands.length === 0 || selectedBrands.includes(shoe.brand);
      const matchesPrice = shoe.price <= priceRange;
      return matchesBrand && matchesPrice;
    });
  }, [selectedBrands, priceRange]);

  // ─── Pagination ────────────────────────────────────
  const totalPages = Math.ceil(filteredShoes.length / SHOES_PER_PAGE);
  // a page past the end (old link, fewer shoes after filtering) shows page 1
  const currentPage = query.page <= totalPages ? query.page : 1;
  const paginatedShoes = filteredShoes.slice(
    (currentPage - 1) * SHOES_PER_PAGE,
    currentPage * SHOES_PER_PAGE,
  );

  return (
    <section className={styles.storeSection}>
      {/* ─── Header ──────────────────────────────── */}
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <div>
            <h1 className={styles.title}>All Shoes</h1>
            <p className={styles.subtitle}>Browse the full collection.</p>
          </div>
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
              <h3 className={styles.filterTitle}>Brand</h3>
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
            Array.from({ length: 6 }).map((_, i) => (
              <ShoeCardSkeleton key={i} />
            ))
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
