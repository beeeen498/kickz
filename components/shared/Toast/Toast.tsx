"use client";

import { useEffect, useRef } from "react";
import useToastStore from "@/store/useToastStore";
import styles from "./Toast.module.scss";

const Toast = () => {
  const { message, isVisible, hideToast } = useToastStore();
  const startX = useRef(0);

  // ─── Swipe to dismiss (touch) ──────────────────────
  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = e.changedTouches[0].clientX - startX.current;
    // swipe right to dismiss
    if (diff > 80) hideToast();
  };

  return (
    <div
      className={`${styles.toast} ${isVisible ? styles.toastVisible : ""}`}
      onClick={hideToast}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <span className={styles.message}>{message}</span>
    </div>
  );
};

export default Toast;
