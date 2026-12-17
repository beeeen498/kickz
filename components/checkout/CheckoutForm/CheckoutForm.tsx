"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FaCcAmex, FaCcMastercard, FaCcVisa } from "react-icons/fa";
import useCartStore from "@/store/useCartStore";
import useToastStore from "@/store/useToastStore";
import {
  CARD_BRAND_NAMES,
  cardBrand,
  firstErrorField,
  formatCardNumber,
  formatCvv,
  formatExpiry,
  validateCheckout,
  type CardBrand,
  type CheckoutField,
  type CheckoutFields,
} from "@/lib/checkoutValidation";
import styles from "./CheckoutForm.module.scss";

/** The card brand's icon, named for screen readers. */
const CardBrandIcon = ({ brand }: { brand: CardBrand }) => {
  const props = {
    role: "img",
    "aria-label": CARD_BRAND_NAMES[brand],
    className: styles.brandIcon,
  };
  if (brand === "visa") return <FaCcVisa {...props} />;
  if (brand === "mastercard") return <FaCcMastercard {...props} />;
  return <FaCcAmex {...props} />;
};

const EMPTY: CheckoutFields = {
  name: "",
  email: "",
  address: "",
  city: "",
  zip: "",
  country: "",
  number: "",
  expiry: "",
  cvv: "",
};

// card fields are formatted while typing (#7)
const FORMAT: Partial<Record<CheckoutField, (value: string) => string>> = {
  number: formatCardNumber,
  expiry: formatExpiry,
  cvv: formatCvv,
};

interface FieldProps {
  name: CheckoutField;
  label: string;
  value: string;
  error?: string;
  hint?: string;
  full?: boolean;
  type?: string;
  autoComplete: string;
  inputMode?: "numeric" | "email";
  placeholder?: string;
  onChange: (name: CheckoutField, value: string) => void;
  children?: ReactNode; // shown inside the input, on the right (brand icon)
}

/** A labelled input with its hint and error message. */
const Field = ({
  name,
  label,
  value,
  error,
  hint,
  full,
  type = "text",
  autoComplete,
  inputMode,
  placeholder,
  onChange,
  children,
}: FieldProps) => {
  const id = `checkout-${name}`;
  const describedBy =
    [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className={full ? styles.fieldFull : styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.inputWrapper}>
        <input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          inputMode={inputMode}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(name, e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${styles.input} ${error ? styles.inputError : ""}`}
        />
        {children}
      </div>
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
};

const CheckoutForm = () => {
  const router = useRouter();
  const clearCart = useCartStore((state) => state.clearCart);
  const showToast = useToastStore((state) => state.showToast);

  const [fields, setFields] = useState<CheckoutFields>(EMPTY);
  const [paymentMethod, setPaymentMethod] = useState("card");
  // errors show after the first "Place Order", then update while typing
  const [submitted, setSubmitted] = useState(false);

  const payWithCard = paymentMethod === "card";
  const errors = submitted ? validateCheckout(fields, payWithCard) : {};

  // ─── Payment shows once every shipping field has something ─
  const shippingComplete = (
    ["name", "email", "address", "city", "zip", "country"] as const
  ).every((field) => fields[field].trim() !== "");

  const handleChange = (name: CheckoutField, value: string) => {
    const format = FORMAT[name];
    setFields((prev) => ({ ...prev, [name]: format ? format(value) : value }));
  };

  // ─── Place order — check, then clear cart, redirect, toast ─
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    const first = firstErrorField(validateCheckout(fields, payWithCard));
    if (first) {
      // the cursor goes to the first mistake (inputs are named after fields)
      const input = e.currentTarget.elements.namedItem(first);
      if (input instanceof HTMLInputElement) input.focus();
      return;
    }
    clearCart();
    showToast("Order placed!");
    router.push("/");
  };

  const field = (name: CheckoutField) => ({
    name,
    value: fields[name],
    error: errors[name],
    onChange: handleChange,
  });

  const brand = cardBrand(fields.number);

  return (
    // noValidate: the form shows its own messages, not the browser's
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {/* ─── Shipping section ──────────────────────────── */}
      <section className={styles.section}>
        <h2 className={styles.heading}>Shipping Information</h2>

        <div className={styles.fields}>
          <Field {...field("name")} label="Full name" autoComplete="name" />
          <Field
            {...field("email")}
            label="Email"
            type="email"
            inputMode="email"
            autoComplete="email"
          />
          <Field
            {...field("address")}
            label="Address"
            autoComplete="street-address"
            full
          />
          <Field
            {...field("city")}
            label="City"
            autoComplete="address-level2"
          />
          <Field
            {...field("zip")}
            label="ZIP code"
            autoComplete="postal-code"
          />
          <Field
            {...field("country")}
            label="Country"
            autoComplete="country-name"
            full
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
                type="button"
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
          {payWithCard && (
            <div className={styles.fields}>
              <Field
                {...field("number")}
                label="Card number"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="1234 5678 9012 3456"
                hint="Demo: any card number works"
                full
              >
                {brand && <CardBrandIcon brand={brand} />}
              </Field>
              <Field
                {...field("expiry")}
                label="Expiry (MM / YY)"
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM / YY"
              />
              <Field
                {...field("cvv")}
                label="CVV"
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder="123"
              />
            </div>
          )}

          {/* ─── Mock message for other methods ─────────── */}
          {!payWithCard && (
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
          <button type="submit" className={styles.placeOrderBtn}>
            Place Order
          </button>

          {/* ─── Demo notice ───────────────────────────── */}
          <p className={styles.demoNotice}>
            This is a demo — no real payments are processed.
          </p>
        </section>
      )}
    </form>
  );
};

export default CheckoutForm;
