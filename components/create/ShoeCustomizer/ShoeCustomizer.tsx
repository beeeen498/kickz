"use client";

import { useState, useCallback } from "react";
import { getDefaultParts, MeshPart } from "@/data/meshParts";
import CustomizableShoe from "@/components/create/CustomizableShoe/CustomizableShoe";
import ColorPanel from "@/components/create/ColorPanel/ColorPanel";
import styles from "./ShoeCustomizer.module.scss";

const ShoeCustomizer = () => {
  const [meshParts, setMeshParts] = useState<MeshPart[]>(getDefaultParts());
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [highlightedPart, setHighlightedPart] = useState<string | null>(null);

  // ─── Select a part (from panel only) ───────────────────
  const handleSelectPart = useCallback((meshName: string) => {
    setSelectedPart((prev) => {
      const next = prev === meshName ? null : meshName;
      setHighlightedPart(next);
      return next;
    });
  }, []);

  // ─── Change a part's color ─────────────────────────────
  const handleColorChange = useCallback((meshName: string, color: string) => {
    setMeshParts((prev) =>
      prev.map((part) => (part.name === meshName ? { ...part, color } : part)),
    );
    // remove highlight once user picks a color
    setHighlightedPart(null);
  }, []);

  // ─── Reset all parts to default grey ───────────────────
  const handleReset = useCallback(() => {
    setMeshParts(getDefaultParts());
    setSelectedPart(null);
    setHighlightedPart(null);
  }, []);

  return (
    <div className={styles.customizer}>
      {/* ─── 3D canvas (left / top on mobile) ────────── */}
      <div className={styles.canvasWrapper}>
        <CustomizableShoe
          meshParts={meshParts}
          selectedPart={selectedPart}
          highlightedPart={highlightedPart}
        />
      </div>

      {/* ─── Color panel (right / bottom on mobile) ──── */}
      <div className={styles.panelWrapper}>
        <ColorPanel
          meshParts={meshParts}
          selectedPart={selectedPart}
          onSelectPart={handleSelectPart}
          onColorChange={handleColorChange}
          onReset={handleReset}
        />
      </div>
    </div>
  );
};

export default ShoeCustomizer;