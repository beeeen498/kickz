import styles from "./ShoeCardSkeleton.module.scss";

const ShoeCardSkeleton = () => {
  return (
    <div className={styles.skeleton}>
      <div className={styles.image} />
      <div className={styles.info}>
        <div className={styles.name} />
        <div className={styles.price} />
      </div>
    </div>
  );
};

export default ShoeCardSkeleton;
