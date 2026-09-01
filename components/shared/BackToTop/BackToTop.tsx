"use client";

import { useState, useEffect } from "react";
import { FaArrowUp } from "react-icons/fa6";
import styles from "./BackToTop.module.scss";

const BackToTop = () => {
  const [visible, setVisible] = useState(false);

  // ─── Show button after scrolling 300px ─────────────
  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ─── Scroll to top ────────────────────────────────
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      className={`${styles.backToTop} ${visible ? styles.visible : ""}`}
      onClick={scrollToTop}
      aria-label="Back to top"
    >
      <FaArrowUp size={18} />
    </button>
  );
};

export default BackToTop;
