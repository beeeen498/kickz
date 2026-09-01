"use client";

import { useState } from "react";
import { MeshPart, presets } from "@/data/meshParts";
import { ShoeType } from "@/types";
import useToastStore from "@/store/useToastStore";
import useCartStore from "@/store/useCartStore";
import styles from "./ColorPanel.module.scss";

// ─── Props ───────────────────────────────────────────────
interface ColorPanelProps {
  meshParts: MeshPart[];
  selectedPart: string | null;
  onSelectPart: (meshName: string) => void;
  onColorChange: (meshName: string, color: string) => void;
  onReset: () => void;
  onApplyPreset: (name: string, colors: Record<string, string>) => void;
  activePreset: string | null;
  shoeName: string;
  onNameChange: (name: string) => void;
  captureScreenshot: () => string;
}

const ColorPanel = ({
  meshParts,
  selectedPart,
  onSelectPart,
  onColorChange,
  onReset,
  onApplyPreset,
  activePreset,
  shoeName,
  onNameChange,
  captureScreenshot,
}: ColorPanelProps) => {
  const [selectedSizes, setSelectedSizes] = useState<number[]>([]);
  const { addItem } = useCartStore();
  const { showToast } = useToastStore();

  const toggleSize = (size: number) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
    );
  };

  // ─── Add to cart with screenshot ───────────────────────
  const handleAddToCart = () => {
    if (selectedSizes.length === 0) return;

    const screenshot = captureScreenshot();

    const customShoe: ShoeType = {
      id: `custom-${Date.now()}`,
      name: shoeName || "CUSTOM SHOE",
      img: screenshot,
      color: "#808080",
      model: "",
      brand: "",
      description: "Your one-of-a-kind custom design.",
      sizes: [38, 39, 40, 41, 42, 43, 44, 45],
      price: 250,
    };

    selectedSizes.forEach((size) => {
      addItem(customShoe, size);
    });

    showToast(
      selectedSizes.length === 1
        ? `${customShoe.name} added to cart!`
        : `${customShoe.name} (${selectedSizes.length} sizes) added to cart!`,
    );
  };

  return (
    <div className={styles.panel}>
      {/* ─── Header ──────────────────────────────────── */}
      <div className={styles.header}>
        <h2 className={styles.title}>Customize</h2>
        <button className={styles.resetBtn} onClick={onReset}>
          Reset
        </button>
      </div>

      {/* ─── Name input ──────────────────────────────── */}
      <div className={styles.nameSection}>
        <input
          type="text"
          className={styles.nameInput}
          placeholder="Name your shoe..."
          value={shoeName}
          onChange={(e) => onNameChange(e.target.value)}
          maxLength={30}
        />
      </div>

      {/* ─── Presets ─────────────────────────────────── */}
      <div className={styles.presets}>
        {presets.map((preset) => (
          <button
            key={preset.name}
            className={`${styles.presetBtn} ${activePreset === preset.name ? styles.presetBtnActive : ""}`}
            onClick={() => onApplyPreset(preset.name, preset.colors)}
          >
            <div className={styles.presetSwatches}>
              {Object.values(preset.colors)
                .slice(0, 4)
                .map((color, i) => (
                  <span
                    key={i}
                    className={styles.presetDot}
                    style={{ backgroundColor: color }}
                  />
                ))}
            </div>
            <span className={styles.presetName}>{preset.name}</span>
          </button>
        ))}
      </div>

      {/* ─── Parts list ──────────────────────────────── */}
      <div className={styles.partsList}>
        {meshParts.map((part) => (
          <div
            key={part.name}
            className={`${styles.partItem} ${selectedPart === part.name ? styles.partItemActive : ""}`}
            onClick={() => onSelectPart(part.name)}
          >
            <div
              className={styles.swatch}
              style={{ backgroundColor: part.color }}
            />
            <span className={styles.partLabel}>{part.label}</span>
            {selectedPart === part.name && (
              <input
                type="color"
                className={styles.colorInput}
                value={part.color}
                onChange={(e) => onColorChange(part.name, e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            )}
          </div>
        ))}
      </div>

      {/* ─── Footer — size selection + add to cart ──── */}
      <div className={styles.footer}>
        <p className={styles.price}>$250</p>
        <div className={styles.sizeSection}>
          <p className={styles.sizeLabel}>Select Size</p>
          <div className={styles.sizeGrid}>
            {[38, 39, 40, 41, 42, 43, 44, 45].map((size) => (
              <button
                key={size}
                className={`${styles.sizeBtn} ${selectedSizes.includes(size) ? styles.sizeBtnActive : ""}`}
                onClick={() => toggleSize(size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* custom add to cart button with screenshot */}
        <button
          className={styles.addToCartBtn}
          onClick={handleAddToCart}
          disabled={selectedSizes.length === 0}
        >
          {selectedSizes.length === 0 ? "Select a Size" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
};

export default ColorPanel;
