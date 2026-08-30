"use client";

import { useState, useCallback, useEffect } from "react";
import { getDefaultParts, MeshPart } from "@/data/meshParts";
import CustomizableShoe from "@/components/create/CustomizableShoe/CustomizableShoe";
import ColorPanel from "@/components/create/ColorPanel/ColorPanel";
import styles from "./ShoeCustomizer.module.scss";

// ─── LocalStorage keys ───────────────────────────────────
const PARTS_KEY = "kickz-custom-shoe";
const NAME_KEY = "kickz-custom-shoe-name";

// ─── Load saved design or use defaults ───────────────────
const loadSavedParts = (): MeshPart[] => {
  if (typeof window === "undefined") return getDefaultParts();

  const saved = localStorage.getItem(PARTS_KEY);
  if (!saved) return getDefaultParts();

  try {
    return JSON.parse(saved);
  } catch {
    return getDefaultParts();
  }
};

const loadSavedName = (): string => {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(NAME_KEY) || "";
};

const ShoeCustomizer = () => {
  const [meshParts, setMeshParts] = useState<MeshPart[]>(getDefaultParts);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [highlightedPart, setHighlightedPart] = useState<string | null>(null);
  const [shoeName, setShoeName] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  // ─── Load saved design on mount ────────────────────────
  useEffect(() => {
    setMeshParts(loadSavedParts());
    setShoeName(loadSavedName());
    setLoaded(true);
  }, []);

  // ─── Save parts to localStorage ────────────────────────
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(PARTS_KEY, JSON.stringify(meshParts));
  }, [meshParts, loaded]);

  // ─── Save name to localStorage ─────────────────────────
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(NAME_KEY, shoeName);
  }, [shoeName, loaded]);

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
    setActivePreset(null);
  }, []);

  // ─── Apply a preset theme ─────────────────────────────
  const handleApplyPreset = useCallback(
    (name: string, colors: Record<string, string>) => {
      setMeshParts((prev) =>
        prev.map((part) => ({
          ...part,
          color: colors[part.name] || part.color,
        })),
      );
      setSelectedPart(null);
      setHighlightedPart(null);
      setActivePreset(name);
    },
    [],
  );

  // ─── Reset everything ─────────────────────────────────
  const handleReset = useCallback(() => {
    setMeshParts(getDefaultParts());
    setSelectedPart(null);
    setHighlightedPart(null);
    setActivePreset(null);
    setShoeName("");
    localStorage.removeItem(PARTS_KEY);
    localStorage.removeItem(NAME_KEY);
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
          onApplyPreset={handleApplyPreset}
          activePreset={activePreset}
          shoeName={shoeName}
          onNameChange={setShoeName}
        />
      </div>
    </div>
  );
};

export default ShoeCustomizer;
