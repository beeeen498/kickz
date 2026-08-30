"use client";

import { featuredShoes } from "@/data/featuredShoes";
import styles from "./FeaturedItems.module.scss";

const FeaturedItems = () => {
  return (
    <section className={styles.featuredSection}>
      {/* ─── Section header ──────────────────────────── */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>New Drops</h2>
        <p className={styles.sectionSubtitle}>
          Fresh kicks just landed — don't sleep on these.
        </p>
      </div>

      {/* ─── Bento grid ──────────────────────────────── */}
      <div className={styles.grid}>
        {featuredShoes.map((shoe) => {
          // pick card size based on shoe id
          const isTall = shoe.id === "moon-boot";

          return (
            <div
              key={shoe.id}
              className={`
                ${styles.card}
                ${isTall ? styles.cardTall : ""}
              `}
            >
              {/* ─── Name & price ──────────────────── */}
              <div className={styles.cardInfo}>
                <span className={styles.cardName}>{shoe.name}</span>
                <span className={styles.cardPrice}>${shoe.price}</span>
              </div>

              {/* ─── View Details button ───────────── */}
              <button className={styles.viewBtn}>View Details</button>

              {/* ─── Image ─────────────────────────── */}
              <div className={styles.cardImageWrapper}>
                <img
                  src={shoe.img}
                  alt={shoe.name}
                  className={styles.cardImage}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FeaturedItems;
