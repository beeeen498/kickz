"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useCartStore from "@/store/useCartStore";
import useToastStore from "@/store/useToastStore";
import styles from "./CheckoutForm.module.scss";

const CheckoutForm = () => {
  const router = useRouter();
  const clearCart = useCartStore((state) => state.clearCart);
  const showToast = useToastStore((state) => state.showToast);

  // ─── Shipping fields ──────────────────────────────────
  const [shipping, setShipping] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    zip: "",
    country: "",
  });

  // ─── Payment method ───────────────────────────────────
  const [paymentMethod, setPaymentMethod] = useState("card");

  // ─── Card fields (mocked) ─────────────────────────────
  const [card, setCard] = useState({
    number: "",
    expiry: "",
    cvv: "",
  });

  // ─── Check if shipping is filled ──────────────────────
  const shippingComplete = Object.values(shipping).every(
    (val) => val.trim() !== "",
  );

  // ─── Handle shipping input changes ────────────────────
  const handleShippingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShipping({ ...shipping, [e.target.name]: e.target.value });
  };

  // ─── Handle card input changes ────────────────────────
  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCard({ ...card, [e.target.name]: e.target.value });
  };

  // ─── Place order — clear cart, redirect, toast ────────
  const handlePlaceOrder = () => {
    clearCart();
    showToast("Order placed!");
    router.push("/");
  };

  return (
    <div className={styles.form}>
      {/* ─── Shipping section ──────────────────────────── */}
      <section className={styles.section}>
        <h2 className={styles.heading}>Shipping Information</h2>

        <div className={styles.fields}>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={shipping.name}
            onChange={handleShippingChange}
            className={styles.input}
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={shipping.email}
            onChange={handleShippingChange}
            className={styles.input}
          />
          <input
            type="text"
            name="address"
            placeholder="Address"
            value={shipping.address}
            onChange={handleShippingChange}
            className={styles.inputFull}
          />
          <input
            type="text"
            name="city"
            placeholder="City"
            value={shipping.city}
            onChange={handleShippingChange}
            className={styles.input}
          />
          <input
            type="text"
            name="zip"
            placeholder="ZIP Code"
            value={shipping.zip}
            onChange={handleShippingChange}
            className={styles.input}
          />
          <input
            type="text"
            name="country"
            placeholder="Country"
            value={shipping.country}
            onChange={handleShippingChange}
            className={styles.inputFull}
          />
        </div>
      </section>

      {/* ─── Payment section (only shows after shipping) ── */}
      {shippingComplete && (
        <section className={styles.section}>
          <h2 className={styles.heading}>Payment</h2>

          {/* ─── Payment method tabs ───────────────────── */}
          <div className={styles.methods}>
            {["card", "paypal", "gpay", "applepay"].map((method) => (
              <button
                key={method}
                className={`${styles.methodBtn} ${
                  paymentMethod === method ? styles.methodActive : ""
                }`}
                onClick={() => setPaymentMethod(method)}
              >
                {method === "card" && "Card"}
                {method === "paypal" && "PayPal"}
                {method === "gpay" && "Google Pay"}
                {method === "applepay" && "Apple Pay"}
              </button>
            ))}
          </div>

          {/* ─── Card fields (only for card method) ────── */}
          {paymentMethod === "card" && (
            <div className={styles.fields}>
              <input
                type="text"
                name="number"
                placeholder="Card Number"
                value={card.number}
                onChange={handleCardChange}
                className={styles.inputFull}
              />
              <input
                type="text"
                name="expiry"
                placeholder="MM / YY"
                value={card.expiry}
                onChange={handleCardChange}
                className={styles.input}
              />
              <input
                type="text"
                name="cvv"
                placeholder="CVV"
                value={card.cvv}
                onChange={handleCardChange}
                className={styles.input}
              />
            </div>
          )}

          {/* ─── Mock message for other methods ─────────── */}
          {paymentMethod !== "card" && (
            <p className={styles.mockMsg}>
              You will be redirected to{" "}
              {paymentMethod === "paypal"
                ? "PayPal"
                : paymentMethod === "gpay"
                  ? "Google Pay"
                  : "Apple Pay"}{" "}
              to complete payment.
            </p>
          )}

          {/* ─── Place order button ────────────────────── */}
          <button className={styles.placeOrderBtn} onClick={handlePlaceOrder}>
            Place Order
          </button>

          {/* ─── Demo notice ───────────────────────────── */}
          <p className={styles.demoNotice}>
            This is a demo — no real payments are processed.
          </p>
        </section>
      )}
    </div>
  );
};

export default CheckoutForm;
