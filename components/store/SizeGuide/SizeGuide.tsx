"use client";

import { IoMdClose } from "react-icons/io";
import styles from "./SizeGuide.module.scss";

// ─── Size conversion data ────────────────────────────────
const sizes = [
  { eu: 38, us: 6, uk: 5 },
  { eu: 39, us: 7, uk: 6 },
  { eu: 40, us: 7.5, uk: 6.5 },
  { eu: 41, us: 8, uk: 7 },
  { eu: 42, us: 9, uk: 8 },
  { eu: 43, us: 9.5, uk: 8.5 },
  { eu: 44, us: 10, uk: 9 },
  { eu: 45, us: 11, uk: 10 },
];

interface SizeGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

const SizeGuide = ({ isOpen, onClose }: SizeGuideProps) => {
  if (!isOpen) return null;

  return (
    <>
      {/* ─── Dark overlay ──────────────────────────── */}
      <div className={styles.overlay} onClick={onClose} />

      {/* ─── Modal ─────────────────────────────────── */}
      <div className={styles.modal}>
        {/* ─── Header ────────────────────────────── */}
        <div className={styles.header}>
          <h3 className={styles.title}>Size Guide</h3>
          <button
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close size guide"
          >
            <IoMdClose size={24} />
          </button>
        </div>

        {/* ─── Table ─────────────────────────────── */}
        <table className={styles.table}>
          <thead>
            <tr>
              <th>EU</th>
              <th>US</th>
              <th>UK</th>
            </tr>
          </thead>
          <tbody>
            {sizes.map((row) => (
              <tr key={row.eu}>
                <td>{row.eu}</td>
                <td>{row.us}</td>
                <td>{row.uk}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default SizeGuide;
