"use client";

import { LuShoppingBag } from "react-icons/lu";
import useCartStore, { cartCount } from "@/store/useCartStore";
import styles from "./HomepageHeader.module.scss";

const CartIcon = () => {
  const { items, toggleCart } = useCartStore();

  const count = cartCount(items);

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
