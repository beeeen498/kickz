"use client";

import useCartStore from "@/store/useCartStore";
import { ShoeType } from "@/types";
import styles from "./AddToCartBtn.module.scss";

interface AddToCartBtnProps {
  shoe: ShoeType;
  selectedSizes: number[];
}

const AddToCartBtn = ({ shoe, selectedSizes }: AddToCartBtnProps) => {
  const { addItem, openCart } = useCartStore();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedSizes.length === 0) return;

    // ─── Add one item per selected size ───────────────
    selectedSizes.forEach((size) => {
      addItem(shoe, size);
    });

    openCart();
  };

  return (
    <button
      className={styles.addToCartBtn}
      onClick={handleAddToCart}
      disabled={selectedSizes.length === 0}
    >
      {selectedSizes.length === 0 ? "Select a Size" : "Add to Cart"}
    </button>
  );
};

export default AddToCartBtn;
