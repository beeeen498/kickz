"use client";

import useCartStore from "@/store/useCartStore";
import styles from "./OrderSummary.module.scss";

// ─── Shipping cost (0 = free) ───────────────────────────
const SHIPPING_COST = 0;

const OrderSummary = () => {
  const items = useCartStore((state) => state.items);

  // ─── Calculate totals ─────────────────────────────────
  const subtotal = items.reduce(
    (sum, item) => sum + item.shoe.price * item.quantity,
    0,
  );
  const total = subtotal + SHIPPING_COST;

  return (
    <div className={styles.summary}>
      <h2 className={styles.heading}>Order Summary</h2>

      {/* ─── Cart items list ───────────────────────────── */}
      <div className={styles.itemsList}>
        {items.map((item) => (
          <div key={`${item.shoe.id}-${item.size}`} className={styles.item}>
            {/* ─── Shoe image ────────────────────────── */}
            <div className={styles.itemImage}>
              <img
                src={item.shoe.img}
                alt={item.shoe.name}
                className={
                  item.shoe.id.startsWith("custom-") ? "" : styles.tilted
                }
              />
            </div>

            {/* ─── Name, size, quantity ───────────────── */}
            <div className={styles.itemInfo}>
              <span className={styles.itemName}>{item.shoe.name}</span>
              <span className={styles.itemMeta}>
                Size {item.size} · Qty {item.quantity}
              </span>
            </div>

            {/* ─── Price ─────────────────────────────── */}
            <span className={styles.itemPrice}>
              ${item.shoe.price * item.quantity}
            </span>
          </div>
        ))}
      </div>

      {/* ─── Totals ────────────────────────────────────── */}
      <div className={styles.totals}>
        <div className={styles.row}>
          <span>Subtotal</span>
          <span>${subtotal}</span>
        </div>
        <div className={styles.row}>
          <span>Shipping</span>
          <span>{SHIPPING_COST === 0 ? "Free" : `$${SHIPPING_COST}`}</span>
        </div>
        <div className={`${styles.row} ${styles.totalRow}`}>
          <span>Total</span>
          <span>${total}</span>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
