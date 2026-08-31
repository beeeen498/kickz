"use client";

import { useState, useEffect } from "react";
import styles from "./GlobalHeader.module.scss";
import Nav from "../Nav/Nav";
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
        {/* logo */}
        <div className={styles.logo}>
          <span className={styles.logoText}>kickz</span>
        </div>

        {/* navigation */}
        <div className={styles.nav}>
          <Nav scrolled={scrolled} />
        </div>

        {/* icons */}
        <div className={styles.icons}>
          <GlobalCartIcon />
        </div>
      </div>
    </header>
  );
};

export default GlobalHeader;
