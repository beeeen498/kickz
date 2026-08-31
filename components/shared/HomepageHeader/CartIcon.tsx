"use client";

import { LuShoppingBag } from "react-icons/lu";
import useCartStore from "@/store/useCartStore";
import styles from "./HomepageHeader.module.scss";

const CartIcon = () => {
  const { items, toggleCart } = useCartStore();

  // ─── Total items count ──────────────────────────────
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <button
      className={styles.cartBtn}
      onClick={toggleCart}
      aria-label="Open cart"
    >
      <LuShoppingBag size={20} className={styles.icon} />
      {count > 0 && <span className={styles.cartCount}>{count}</span>}
    </button>
  );
};

export default CartIcon;
