"use client";

import { useState, useMemo, useEffect } from "react";
import { shoes } from "@/data/shoes";
import { LuSlidersHorizontal } from "react-icons/lu";
import ShoeCard from "@/components/shared/ShoeCard/ShoeCard";
import ShoeCardSkeleton from "@/components/shared/ShoeCard/ShoeCardSkeleton";
import styles from "./StoreGrid.module.scss";

const SHOES_PER_PAGE = 12;

const StoreGrid = () => {
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  // ─── Brief loading state for initial render ──────────
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // ─── Get all unique brands from data ───────────────
  const brands = useMemo(
    () => [...new Set(shoes.map((s) => s.brand))].sort(),
    [],
  );

  // ─── Get price range from data ─────────────────────
  const minPrice = useMemo(() => Math.min(...shoes.map((s) => s.price)), []);
  const maxPrice = useMemo(() => Math.max(...shoes.map((s) => s.price)), []);

  // ─── Filter state ──────────────────────────────────
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState(maxPrice);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // ─── Toggle brand filter ───────────────────────────
  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand],
    );
    setCurrentPage(1); // reset to page 1 when filter changes
  };

  // ─── Reset page when price changes ────────────────
  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPriceRange(Number(e.target.value));
    setCurrentPage(1);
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
  const paginatedShoes = filteredShoes.slice(
    (currentPage - 1) * SHOES_PER_PAGE,
    currentPage * SHOES_PER_PAGE,
  );

  // ─── Scroll to top on page change ───────────────────
  const goToPage = (page: number) => {
    setCurrentPage(page);
  };
  
  useEffect(() => {
    if (!loading) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentPage]);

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
