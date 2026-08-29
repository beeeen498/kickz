import { useState, useEffect } from "react";
import styles from "./Nav.module.scss";

const Nav = () => {
  const [isOpen, setIsOpen] = useState(false);

  // lock scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.position = "fixed";
      document.body.style.width = "100%";
    } else {
      document.body.style.position = "";
      document.body.style.width = "";
    }
    return () => {
      document.body.style.position = "";
      document.body.style.width = "";
    };
  }, [isOpen]);

  return (
    <nav className={styles.nav}>
      {/* burger icon — mobile only */}
      <button
        className={styles.burger}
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
