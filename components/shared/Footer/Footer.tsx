"use client";

import { useState } from "react";
import Link from "next/link";
import { FaInstagram, FaTiktok, FaXTwitter } from "react-icons/fa6";
import styles from "./Footer.module.scss";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  // ─── Basic email validation ─────────────────────────
  const isValidEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  // ─── Handle subscribe ──────────────────────────────
  const handleSubscribe = () => {
    if (!email.trim()) {
      setError("Please enter your email");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Please enter a valid email");
      return;
    }

    setError("");
    setSubscribed(true);
  };

  return (
    <footer className={styles.footer}>
      {/* ─── Main footer content ─────────────────────── */}
      <div className={styles.sections}>
        {/* ─── Logo + tagline ──────────────────────── */}
        <div className={styles.logoBlock}>
          <span className={styles.logo}>kickz</span>
          <p className={styles.tagline}>Step into style</p>
        </div>

        {/* ─── Nav links ───────────────────────────── */}
        <nav className={styles.navLinks}>
          <Link href="/#hero">Home</Link>
          <Link href="/store">Shop</Link>
          <Link href="/#featured">New Drops</Link>
          <Link href="/create">Create</Link>
        </nav>

        {/* ─── Newsletter ──────────────────────────── */}
        <div className={styles.newsletterBlock}>
          {subscribed ? (
            <p className={styles.successMessage}>You&apos;re in! 🎉</p>
          ) : (
            <>
              <p className={styles.newsletterTitle}>Stay in the loop</p>
              <div className={styles.newsletterForm}>
                <input
                  type="email"
                  placeholder="Your email"
                  className={`${styles.emailInput} ${error ? styles.emailInputError : ""}`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                />
                <button
                  className={styles.subscribeBtn}
                  onClick={handleSubscribe}
                >
                  Subscribe
                </button>
              </div>
              {error && <p className={styles.errorMessage}>{error}</p>}
            </>
          )}
        </div>

        {/* ─── Social icons ────────────────────────── */}
        <div className={styles.socials}>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <FaInstagram size={22} />
          </a>
          <a
            href="https://tiktok.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok"
          >
            <FaTiktok size={22} />
          </a>
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X"
          >
            <FaXTwitter size={22} />
          </a>
        </div>
      </div>

      {/* ─── Copyright bar ───────────────────────────── */}
      <div className={styles.copyright}>
        <p>
          © {new Date().getFullYear()} Kickz. Created by{" "}
          <a
            href="https://www.linkedin.com/in/ben-kedem/"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.creatorLink}
          >
            Ben Kedem
          </a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
