import Link from "next/link";
import GlobalHeader from "@/components/shared/GlobalHeader/GlobalHeader";
import styles from "./not-found.module.scss";

const NotFound = () => {
  return (
    <>
      <GlobalHeader />
      <div className={styles.container}>
        <h1 className={styles.code}>404</h1>
        <p className={styles.message}>This page doesn&apos;t exist.</p>
        <Link href="/store" className={styles.backBtn}>
          Browse the Store
        </Link>
      </div>
    </>
  );
};

export default NotFound;
