"use client";

import { useState, useCallback, useEffect } from "react";
import { getDefaultParts, MeshPart } from "@/data/meshParts";
import CustomizableShoe from "@/components/create/CustomizableShoe/CustomizableShoe";
import ColorPanel from "@/components/create/ColorPanel/ColorPanel";
import styles from "./ShoeCustomizer.module.scss";

// ─── LocalStorage key ────────────────────────────────────
const STORAGE_KEY = "kickz-custom-shoe";

// ─── Load saved design or use defaults ───────────────────
const loadSavedParts = (): MeshPart[] => {
  if (typeof window === "undefined") return getDefaultParts();

  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return getDefaultParts();

  try {
    return JSON.parse(saved);
  } catch {
    return getDefaultParts();
  }
};

const ShoeCustomizer = () => {
  const [meshParts, setMeshParts] = useState<MeshPart[]>(getDefaultParts);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [highlightedPart, setHighlightedPart] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  // ─── Load saved design on mount ────────────────────────
  useEffect(() => {
    setMeshParts(loadSavedParts());
    setLoaded(true);
  }, []);

  // ─── Save to localStorage on every color change ───────
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meshParts));
  }, [meshParts, loaded]);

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
    setHighlightedPart(null);
  }, []);

  // ─── Reset all parts to default grey ───────────────────
  const handleReset = useCallback(() => {
    setMeshParts(getDefaultParts());
    setSelectedPart(null);
    setHighlightedPart(null);
    localStorage.removeItem(STORAGE_KEY);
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
