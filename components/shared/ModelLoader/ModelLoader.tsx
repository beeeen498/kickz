import styles from "./ModelLoader.module.scss";

const ModelLoader = () => {
  return (
    <div className={styles.loader}>
      <div className={styles.spinner} />
      <p className={styles.text}>Loading model...</p>
    </div>
  );
};

export default ModelLoader;
