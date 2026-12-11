"use client";

import { useEffect, useState } from "react";
import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { IoMdClose } from "react-icons/io";
import { useRouter } from "next/navigation";
import useCartStore from "@/store/useCartStore";
import styles from "./CartDrawer.module.scss";

const CartDrawer = () => {
  const { items, isOpen, closeCart, removeItem, updateQuantity, clearCart } =
    useCartStore();

  // ─── "Are you sure?" confirmation for clear cart ────
  const [confirmClear, setConfirmClear] = useState(false);

  const router = useRouter();

  // ─── Calculate total price ──────────────────────────
  const total = items.reduce(
    (sum, item) => sum + item.shoe.price * item.quantity,
    0,
  );

  // ─── Lock body scroll while drawer is open ──────────
  useEffect(() => {
    if (isOpen) {
      document.documentElement.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  // ─── Close, and cancel a pending "Are you sure?" ────
  // (only this drawer closes the cart, so every close goes through here)
  const close = () => {
    setConfirmClear(false);
    closeCart();
  };

  return (
    <>
      {/* ─── Dark overlay ──────────────────────────────── */}
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ""}`}
        onClick={close}
      />

      {/* ─── Drawer panel ──────────────────────────────── */}
      <div className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ""}`}>
        {/* ─── Header ────────────────────────────────── */}
        <div className={styles.header}>
          <h2 className={styles.title}>Your Cart</h2>
          <button
            className={styles.closeBtn}
            onClick={close}
            aria-label="Close cart"
          >
            <IoMdClose size={24} />
          </button>
        </div>

        {/* ─── Empty state ───────────────────────────── */}
        {items.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyMessage}>Your cart is empty</p>
            <p className={styles.emptySubtext}>Add some kicks!</p>
          </div>
        ) : (
          <>
            {/* ─── Items list ──────────────────────────── */}
            <div className={styles.itemsList}>
              {items.map((item) => (
                <div
                  key={`${item.shoe.id}-${item.size}`}
                  className={styles.cartItem}
                >
                  {/* ─── Shoe image ──────────────────── */}
                  <div className={styles.itemImage}>
                    <img
                      src={item.shoe.img}
                      alt={item.shoe.name}
                      className={
                        item.shoe.id.startsWith("custom-")
                          ? ""
                          : styles.tiltedImage
                      }
                    />
                  </div>

                  {/* Details */}
                  <div className={styles.itemDetails}>
                    <span className={styles.itemName}>{item.shoe.name}</span>
                    <span className={styles.itemSize}>Size {item.size}</span>
                    <span className={styles.itemPrice}>
                      ${item.shoe.price * item.quantity}
                    </span>

                    {/* ─── Quantity controls ──────────── */}
                    <div className={styles.quantity}>
                      <button
                        className={styles.qtyBtn}
                        onClick={() =>
                          updateQuantity(
                            item.shoe.id,
                            item.size,
                            item.quantity - 1,
                          )
                        }
                        aria-label="Decrease quantity"
                      >
                        <FiMinus size={14} />
                      </button>
                      <span className={styles.qtyNum}>{item.quantity}</span>
                      <button
                        className={styles.qtyBtn}
                        onClick={() =>
                          updateQuantity(
                            item.shoe.id,
                            item.size,
                            item.quantity + 1,
                          )
                        }
                        aria-label="Increase quantity"
                      >
                        <FiPlus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* ─── Remove button ───────────────── */}
                  <button
                    className={styles.removeBtn}
                    onClick={() => removeItem(item.shoe.id, item.size)}
                    aria-label="Remove item"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
              ))}
            </div>

            {/* ─── Footer ────────────────────────────── */}
            <div className={styles.footer}>
              {/* ─── Total row ────────────────────────── */}
              <div className={styles.totalRow}>
                <span className={styles.totaldLabel}>Total</span>
                <span className={styles.totalPrice}>${total}</span>
              </div>

              {/* ─── Checkout button ─────────────────── */}
              <button
                className={styles.checkoutBtn}
                onClick={() => {
                  close();
                  router.push("/checkout");
                }}
              >
                Checkout
              </button>

              {/* ─── Clear cart ───────────────────────── */}
              {!confirmClear ? (
                <button
                  className={styles.clearLink}
                  onClick={() => setConfirmClear(true)}
                >
                  Clear Cart
                </button>
              ) : (
                <div className={styles.confirmClear}>
                  <p className={styles.confirmText}>Are you sure?</p>
                  <div className={styles.confirmBtns}>
                    <button
                      className={styles.confirmYes}
                      onClick={() => {
                        clearCart();
                        setConfirmClear(false);
                      }}
                    >
                      Yes, clear it
                    </button>
                    <button
                      className={styles.confirmNo}
                      onClick={() => setConfirmClear(false)}
                    >
                      Never mind
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
