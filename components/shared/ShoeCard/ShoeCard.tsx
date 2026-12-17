"use client";

import Link from "next/link";
import { ShoeType } from "@/types";
import styles from "./ShoeCard.module.scss";

// every card image is an 810x810 square (checked by e2e/store.spec.ts).
// Giving the size up front lets the browser lay the card out at full height
// before the image is drawn: Back restores the scroll position only if the
// page is already as tall as before (#39)
export const CARD_IMAGE_SIZE = 810;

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
        <img
          src={shoe.img}
          alt={shoe.name}
          width={CARD_IMAGE_SIZE}
          height={CARD_IMAGE_SIZE}
          className={styles.cardImage}
        />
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
