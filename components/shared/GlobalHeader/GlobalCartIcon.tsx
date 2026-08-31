"use client";

import { LuShoppingBag } from "react-icons/lu";
import useCartStore from "@/store/useCartStore";
import styles from "./GlobalHeader.module.scss";

const GlobalCartIcon = () => {
  const { items, toggleCart } = useCartStore();

  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <button
      className={styles.cartBtn}
      onClick={toggleCart}
      aria-label="Open cart"
    >
      <LuShoppingBag size={20} />
      {count > 0 && <span className={styles.cartCount}>{count}</span>}
    </button>
  );
};

export default GlobalCartIcon;
