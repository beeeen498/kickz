"use client";

import Link from "next/link";
import styles from "./CreateTeaser.module.scss";

const CreateTeaser = () => {
  return (
    <section className={styles.section}>
      {/* ─── Shoe image (left side) ──────────────────── */}
      <div className={styles.imageWrapper}>
        <img
          src="/assets/images/create-teaser/custom-shoe.png"
          alt="Custom shoe with multiple colorways"
          className={styles.shoeImage}
        />
      </div>

      {/* ─── Text + CTA (right side) ─────────────────── */}
      <div className={styles.content}>
        <p className={styles.label}>Custom Studio</p>
        <h2 className={styles.headline}>Design Your Own</h2>
        <p className={styles.description}>
          Pick your colors, name your shoe, and make it yours. No two pairs are
          the same.
        </p>
        <Link href="/create" className={styles.ctaBtn}>
          Start Creating
        </Link>
      </div>
    </section>
  );
};

export default CreateTeaser;
