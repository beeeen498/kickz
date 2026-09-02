"use client";

import GlobalHeader from "@/components/shared/GlobalHeader/GlobalHeader";
import CheckoutForm from "@/components/checkout/CheckoutForm/CheckoutForm";
import OrderSummary from "@/components/checkout/OrderSummary/OrderSummary";
import styles from "./CheckoutPage.module.scss";

const CheckoutPage = () => {
  return (
    <>
      <GlobalHeader />
      <main className={styles.checkout}>
        <h1 className={styles.title}>Checkout</h1>

        {/* ─── Two-column layout ───────────────────────── */}
        <div className={styles.columns}>
          {/* ─── Left: shipping + payment form ─────────── */}
          <CheckoutForm />

          {/* ─── Right: order summary ──────────────────── */}
          <OrderSummary />
        </div>
      </main>
    </>
  );
};

export default CheckoutPage;
