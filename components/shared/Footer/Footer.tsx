"use client";

import Link from "next/link";
import { FaInstagram, FaTiktok, FaXTwitter } from "react-icons/fa6";
import styles from "./Footer.module.scss";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      {/* ─── Three diagonal sections ─────────────────── */}
      <div className={styles.sections}>
        {/* ─── Section 1: Logo + tagline ──────────────── */}
        <div className={styles.section1}>
          <div className={styles.content}>
            <span className={styles.logo}>kickz</span>
            <p className={styles.tagline}>Step into style</p>
          </div>
        </div>

        {/* ─── Section 2: Nav links + social icons ───── */}
        <div className={styles.section2}>
          <div className={styles.content}>
            {/* nav links */}
            <nav className={styles.navLinks}>
              <Link href="/store">Shop</Link>
              <a href="#featured">New Drops</a>
              <Link href="/create">Create</Link>
            </nav>

            {/* social icons */}
            <div className={styles.socials}>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <FaInstagram size={22} />
              </a>
              <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                <FaTiktok size={22} />
              </a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X">
                <FaXTwitter size={22} />
              </a>
            </div>
          </div>
        </div>

        {/* ─── Section 3: Newsletter ─────────────────── */}
        <div className={styles.section3}>
          <div className={styles.content}>
            <p className={styles.newsletterTitle}>Stay in the loop</p>
            <div className={styles.newsletterForm}>
              <input
                type="email"
                placeholder="Your email"
                className={styles.emailInput}
              />
              <button className={styles.subscribeBtn}>Subscribe</button>
            </div>
          </div>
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