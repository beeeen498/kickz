"use client";

import { useRef, useState } from "react";
import useToastStore from "@/store/useToastStore";
import styles from "./Toast.module.scss";

const Toast = () => {
  const { message, isVisible, hideToast } = useToastStore();
  const startX = useRef(0);
  const [dragX, setDragX] = useState(0);
  const dragging = useRef(false);

  // ─── Start drag ────────────────────────────────────
  const handlePointerDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
    dragging.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  // ─── Track drag distance ───────────────────────────
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    const diff = e.clientX - startX.current;
    // only allow dragging to the right
    if (diff > 0) setDragX(diff);
  };

  // ─── Release — dismiss if dragged far enough ───────
  const handlePointerUp = () => {
    dragging.current = false;
    if (dragX > 60) {
      hideToast();
    }
    setDragX(0);
  };

  return (
    <div
      className={`${styles.toast} ${isVisible ? styles.toastVisible : ""}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        transform: isVisible
          ? `translateY(0) translateX(${dragX}px)`
          : "translateY(20px)",
        opacity: isVisible ? 1 - dragX / 150 : 0,
      }}
    >
      <span className={styles.message}>{message}</span>
    </div>
  );
};

export default Toast;
