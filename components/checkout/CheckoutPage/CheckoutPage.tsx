"use client";

import Link from "next/link";
import useCartStore from "@/store/useCartStore";
import GlobalHeader from "@/components/shared/GlobalHeader/GlobalHeader";
import CheckoutForm from "@/components/checkout/CheckoutForm/CheckoutForm";
import OrderSummary from "@/components/checkout/OrderSummary/OrderSummary";
import styles from "./CheckoutPage.module.scss";

const CheckoutPage = () => {
  const items = useCartStore((state) => state.items);

  return (
    <>
      <GlobalHeader />
      <main className={styles.checkout}>
        <h1 className={styles.title}>Checkout</h1>

        {/* ─── Empty cart state ───────────────────────── */}
        {items.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyMessage}>Your cart is empty</p>
            <Link href="/store" className={styles.emptyLink}>
              Browse the store
            </Link>
          </div>
        ) : (
          /* ─── Two-column layout ──────────────────────── */
          <div className={styles.columns}>
            <CheckoutForm />
            <OrderSummary />
          </div>
        )}
      </main>
    </>
  );
};

export default CheckoutPage;
