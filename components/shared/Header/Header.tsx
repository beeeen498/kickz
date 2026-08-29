import { forwardRef } from "react";
import { LuUser } from "react-icons/lu";
import styles from "./Header.module.scss";
import Nav from "../Nav/Nav";
import CartIcon from "./CartIcon";

const Header = forwardRef<HTMLElement>((_, ref) => {
  return (
    <header className={styles.headerContainer} ref={ref}>
      <div className={styles.headerDiv}>
        {/* logo */}
        <div className={styles.logo}>
          <span className={styles.logoText}>kickz</span>
        </div>

        {/* navigation */}
        <div className={styles.nav}>
          <Nav />
        </div>

        {/* icons */}
        <div className={styles.icons}>
          <LuUser size={20} className={styles.icon} />
          <CartIcon />
        </div>
      </div>
    </header>
  );
});

Header.displayName = "Header";

export default Header;
