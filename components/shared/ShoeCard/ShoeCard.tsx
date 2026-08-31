"use client";

import Link from "next/link";
import { ShoeType } from "@/types";
import styles from "./ShoeCard.module.scss";

interface ShoeCardProps {
  shoe: ShoeType;
  className?: string;
}

const ShoeCard = ({ shoe, className = "" }: ShoeCardProps) => {
  return (
    <Link
      href={`/store/${shoe.id}`}
      className={`${styles.card} ${className}`}
      data-shoe-card
    >
      {" "}
      {/* ─── Image ─────────────────────────────────── */}
      <div className={styles.cardImageWrapper}>
        <img src={shoe.img} alt={shoe.name} className={styles.cardImage} />
      </div>
      {/* ─── Name & price ──────────────────────────── */}
      <div className={styles.cardInfo}>
        <span className={styles.cardName}>{shoe.name}</span>
        <span className={styles.cardPrice}>${shoe.price}</span>
      </div>
      {/* ─── View Details button ───────────────────── */}
      <span className={styles.viewBtn}>View Details</span>
    </Link>
  );
};

export default ShoeCard;
