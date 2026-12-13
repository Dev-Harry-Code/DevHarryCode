import styles from "./VoidSpaceBackground.module.css";

export default function VoidSpaceBackground() {
  return (
    <div className={styles.void} aria-hidden="true">
      <div className={styles.stars} />
      <span className={`${styles.comet} ${styles.cometOne}`} />
      <span className={`${styles.comet} ${styles.cometTwo}`} />
      <span className={`${styles.comet} ${styles.cometThree}`} />
    </div>
  );
}
