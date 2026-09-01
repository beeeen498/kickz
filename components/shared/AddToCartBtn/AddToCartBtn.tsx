"use client";

import useCartStore from "@/store/useCartStore";
import useToastStore from "@/store/useToastStore";
import { ShoeType } from "@/types";
import styles from "./AddToCartBtn.module.scss";

interface AddToCartBtnProps {
  shoe: ShoeType;
  selectedSizes: number[];
}

const AddToCartBtn = ({ shoe, selectedSizes }: AddToCartBtnProps) => {
  const { addItem } = useCartStore();
  const { showToast } = useToastStore();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedSizes.length === 0) return;

    // ─── Add one item per selected size ───────────────
    selectedSizes.forEach((size) => {
      addItem(shoe, size);
    });

    // ─── Show toast instead of opening drawer ─────────
    showToast(
      selectedSizes.length === 1
        ? `${shoe.name} added to cart!`
        : `${shoe.name} (${selectedSizes.length} sizes) added to cart!`,
    );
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
