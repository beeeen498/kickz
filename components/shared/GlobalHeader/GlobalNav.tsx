"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { IoMdClose } from "react-icons/io";
import { useIsClient } from "@/hooks/useIsClient";
import styles from "./GlobalNav.module.scss";

const GlobalNav = () => {
  const [isOpen, setIsOpen] = useState(false);
  // the mobile panel is portaled to document.body, which exists only in the browser
  const mounted = useIsClient();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // close menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 600 && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isOpen]);

  return (
    <>
      {/* burger icon — mobile only */}
      <button
        className={styles.burger}
        onClick={() => setIsOpen(true)}
        aria-label="Open menu"
      >
        <span className={styles.burgerLine} />
        <span className={styles.burgerLine} />
        <span className={styles.burgerLine} />
      </button>

      {/* desktop nav */}
      <nav className={styles.desktopNav}>
        <ul className={styles.navList}>
          <li className={styles.navListItem}>
            <Link href="/">Home</Link>
          </li>
          <li className={styles.navListItem}>
            <Link href="/store">Shop</Link>
          </li>
          <li className={styles.navListItem}>
            <Link href="/#featured">New Drops</Link>
          </li>
          <li className={styles.navListItem}>
            <Link href="/create">Create</Link>
          </li>
        </ul>
      </nav>

      {/* mobile overlay + panel — portaled to body */}
      {mounted &&
        createPortal(
          <>
            <div
              className={`${styles.overlay} ${isOpen ? styles.visible : ""}`}
              onClick={() => setIsOpen(false)}
            />
            <div
              className={`${styles.mobilePanel} ${isOpen ? styles.mobilePanelOpen : ""}`}
            >
              {/* close button inside panel */}
              <button
                className={styles.closeBtn}
                onClick={() => setIsOpen(false)}
                aria-label="Close menu"
              >
                <IoMdClose size={28} />
              </button>

              <ul className={styles.mobileList}>
                <li onClick={() => setIsOpen(false)}>
                  <Link href="/">Home</Link>
                </li>
                <li onClick={() => setIsOpen(false)}>
                  <Link href="/store">Shop</Link>
                </li>
                <li onClick={() => setIsOpen(false)}>
                  <Link href="/#featured">New Drops</Link>
                </li>
                <li onClick={() => setIsOpen(false)}>
                  <Link href="/create">Create</Link>
                </li>
              </ul>
            </div>
          </>,
          document.body,
        )}
    </>
  );
};

export default GlobalNav;
