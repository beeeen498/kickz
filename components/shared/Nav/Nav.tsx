import { useState, useEffect } from "react";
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
          men
        </li>
        <li className={styles.navListItem} onClick={() => setIsOpen(false)}>
          women
        </li>
        <li className={styles.navListItem} onClick={() => setIsOpen(false)}>
          kids
        </li>
      </ul>
    </nav>
  );
};

export default Nav;
