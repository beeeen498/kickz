import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./Nav.module.scss";

const Nav = ({ scrolled }: { scrolled: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);

  // lock scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.documentElement.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <nav className={styles.nav}>
      {/* burger icon — mobile only */}
      <button
        className={`${styles.burger} ${scrolled ? styles.burgerWhite : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle menu"
      >
        <span className={`${styles.burgerLine} ${isOpen ? styles.open : ""}`} />
        <span className={`${styles.burgerLine} ${isOpen ? styles.open : ""}`} />
        <span className={`${styles.burgerLine} ${isOpen ? styles.open : ""}`} />
      </button>

      {/* overlay — mobile only */}
      <div
        className={`${styles.overlay} ${isOpen ? styles.visible : ""}`}
        onClick={() => setIsOpen(false)}
      />

      {/* nav links */}
      <ul className={`${styles.navList} ${isOpen ? styles.navListOpen : ""}`}>
        <li className={styles.navListItem} onClick={() => setIsOpen(false)}>
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById("hero");
              if (el) {
                el.scrollIntoView({ behavior: "smooth" });
              } else {
                window.location.href = "/#hero";
              }
            }}
          >
            Home
          </a>
        </li>
        <li className={styles.navListItem} onClick={() => setIsOpen(false)}>
          <Link href="/store">Shop</Link>
        </li>
        <li className={styles.navListItem} onClick={() => setIsOpen(false)}>
          <a
            href="#featured"
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById("featured");
              if (el) {
                // already on homepage — just scroll
                el.scrollIntoView({ behavior: "smooth" });
              } else {
                // on another page — navigate, then scroll
                window.location.href = "/#featured";
              }
            }}
          >
            New Drops
          </a>
        </li>
        <li className={styles.navListItem} onClick={() => setIsOpen(false)}>
          <Link href="/create">Create</Link>
        </li>
      </ul>
    </nav>
  );
};

export default Nav;
