"use client";

import { MeshPart } from "@/data/meshParts";
import styles from "./ColorPanel.module.scss";

// ─── Props ───────────────────────────────────────────────
interface ColorPanelProps {
  meshParts: MeshPart[];
  selectedPart: string | null;
  onSelectPart: (meshName: string) => void;
  onColorChange: (meshName: string, color: string) => void;
  onReset: () => void;
}

const ColorPanel = ({
  meshParts,
  selectedPart,
  onSelectPart,
  onColorChange,
  onReset,
}: ColorPanelProps) => {
  return (
    <div className={styles.panel}>
      {/* ─── Header ──────────────────────────────────── */}
      <div className={styles.header}>
        <h2 className={styles.title}>Customize</h2>
        <button className={styles.resetBtn} onClick={onReset}>
          Reset
        </button>
      </div>

      {/* ─── Parts list ──────────────────────────────── */}
      <div className={styles.partsList}>
        {meshParts.map((part) => (
          <div
            key={part.name}
            className={`${styles.partItem} ${selectedPart === part.name ? styles.partItemActive : ""}`}
            onClick={() => onSelectPart(part.name)}
          >
            {/* color swatch */}
            <div
              className={styles.swatch}
              style={{ backgroundColor: part.color }}
            />

            {/* part label */}
            <span className={styles.partLabel}>{part.label}</span>

            {/* color picker — only visible when selected */}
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
    </div>
  );
};

export default ColorPanel;
