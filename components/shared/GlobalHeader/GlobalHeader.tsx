"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./GlobalHeader.module.scss";
import GlobalNav from "./GlobalNav";
import GlobalCartIcon from "./GlobalCartIcon";

const GlobalHeader = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`${styles.headerContainer} ${scrolled ? styles.scrolled : ""}`}
    >
      <div className={styles.headerDiv}>
        <div className={styles.logo}>
          <span className={styles.logoText}>
            <Link href="/">kickz</Link>
          </span>
        </div>

        <div className={styles.nav}>
          <GlobalNav />
        </div>

        <div className={styles.icons}>
          <GlobalCartIcon />
        </div>
      </div>
    </header>
  );
};

export default GlobalHeader;
