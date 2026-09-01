import { forwardRef, useState, useEffect } from "react";
import styles from "./HomepageHeader.module.scss";
import Nav from "./Nav";
import CartIcon from "./CartIcon";

const Header = forwardRef<HTMLElement>((_, ref) => {
  const [scrolled, setScrolled] = useState(false);

  // ─── Toggle sticky header on scroll ─────────────────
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
      ref={ref}
    >
      <div className={styles.headerDiv}>
        {/* logo */}
        <div className={styles.logo}>
          <span className={styles.logoText}>
            <a href="#hero">kickz</a>
          </span>
        </div>

        {/* navigation */}
        <div className={styles.nav}>
          <Nav scrolled={scrolled} />
        </div>

        {/* icons */}
        <div className={styles.icons}>
          <CartIcon />
        </div>
      </div>
    </header>
  );
});

Header.displayName = "Header";

export default Header;
