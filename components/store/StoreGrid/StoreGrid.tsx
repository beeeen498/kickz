"use client";

import { shoes } from "@/data/shoes";
import ShoeCard from "@/components/shared/ShoeCard/ShoeCard";
import styles from "./StoreGrid.module.scss";

const StoreGrid = () => {
  return (
    <section className={styles.storeSection}>
      {/* ─── Header ──────────────────────────────── */}
      <div className={styles.header}>
        <h1 className={styles.title}>All Shoes</h1>
        <p className={styles.subtitle}>Browse the full collection.</p>
      </div>

      {/* ─── Shoe grid ───────────────────────────── */}
      <div className={styles.grid}>
        {shoes.map((shoe) => (
          <ShoeCard key={shoe.id} shoe={shoe} />
        ))}
      </div>
    </section>
  );
};

export default StoreGrid;
