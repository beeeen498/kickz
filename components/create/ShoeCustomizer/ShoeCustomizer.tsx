"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import type { RootState } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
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
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const canvasWrapperRef = useRef<HTMLDivElement>(null);
  const threeStore = useRef<RootState | null>(null);

  const handleStoreReady = useCallback((store: RootState) => {
    threeStore.current = store;
  }, []);

  // ─── Load saved design on mount ────────────────────────
  // After the first render on purpose: the server cannot read localStorage, so
  // reading it during render would differ from the server HTML (hydration error)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from localStorage after hydration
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

  // ─── Capture canvas screenshot ─────────────────────────
  const captureScreenshot = useCallback((): string => {
    if (!canvasWrapperRef.current || !threeStore.current) return "";
    const canvas = canvasWrapperRef.current.querySelector("canvas");
    if (!canvas) return "";

    const { camera, gl, scene } = threeStore.current;
    // the Create canvas uses a perspective camera (it has a field of view)
    if (!(camera instanceof THREE.PerspectiveCamera)) {
      console.error(
        "Custom shoe screenshot skipped: the 3D camera is not a PerspectiveCamera",
      );
      return "";
    }
    const controls = threeStore.current.controls as OrbitControlsImpl | null;

    const savedPos = camera.position.clone();
    const savedTarget = controls?.target?.clone();
    camera.position.set(5.5, 0, -2.5);
    camera.lookAt(-5, 0.1, 0);
    camera.rotation.z = Math.PI / 1.3;
    if (controls) {
      controls.enabled = false;
      controls.target.set(0, 0, 0);
    }

    const savedFov = camera.fov;
    camera.fov = 65;
    camera.updateProjectionMatrix();

    gl.render(scene, camera);

    camera.fov = savedFov;
    camera.updateProjectionMatrix();

    // shrink to a small thumbnail to save localStorage space
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = 300;
    tempCanvas.height = 300;
    const ctx = tempCanvas.getContext("2d");
    // crop the center of the canvas
    const cropSize = Math.min(canvas.width, canvas.height) * 0.725;
    const cropX = (canvas.width - cropSize) / 2;
    const cropY = (canvas.height - cropSize) / 2 + 160;
    ctx?.drawImage(canvas, cropX, cropY, cropSize, cropSize, 0, 0, 300, 300);
    const dataUrl = tempCanvas.toDataURL("image/png");

    camera.position.copy(savedPos);
    if (controls && savedTarget) {
      controls.target.copy(savedTarget);
      controls.enabled = true;
      controls.update();
    }

    return dataUrl;
  }, []);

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
    setShoeName("");
    setActivePreset(null);
    localStorage.removeItem(PARTS_KEY);
    localStorage.removeItem(NAME_KEY);
  }, []);

  return (
    <div className={styles.customizer}>
      {/* ─── 3D canvas (left / top on mobile) ────────── */}
      <div className={styles.canvasWrapper} ref={canvasWrapperRef}>
        <CustomizableShoe
          meshParts={meshParts}
          selectedPart={selectedPart}
          highlightedPart={highlightedPart}
          onStoreReady={handleStoreReady}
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
          captureScreenshot={captureScreenshot}
        />
      </div>
    </div>
  );
};

export default ShoeCustomizer;
