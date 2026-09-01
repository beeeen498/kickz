"use client";

import { useState, Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { useGLTF, OrbitControls, Bounds } from "@react-three/drei";
import { ShoeType } from "@/types";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import SizeGuide from "@/components/store/SizeGuide/SizeGuide";
import AddToCartBtn from "@/components/shared/AddToCartBtn/AddToCartBtn";
import styles from "./ItemView.module.scss";

// ─── 3D loading spinner (inside Canvas) ──────────────────
const ModelLoaderR3F = () => {
  return (
    <Html center>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <div
          style={{
            width: "40px",
            height: "40px",
            border: "3px solid rgba(0,0,0,0.1)",
            borderTopColor: "black",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <p
          style={{
            fontSize: "14px",
            fontWeight: 600,
            color: "rgba(0,0,0,0.5)",
            margin: 0,
          }}
        >
          Loading model...
        </p>
      </div>
    </Html>
  );
};

// ─── 3D shoe model ───────────────────────────────────────
const ShoeModel = ({ modelPath }: { modelPath: string }) => {
  const { scene } = useGLTF(modelPath);

  useEffect(() => {
    // Recenter model box
    const box = new THREE.Box3().setFromObject(scene);
    const center = box.getCenter(new THREE.Vector3());
    scene.position.sub(center);

    // Fix mesh materials and lighting response
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material.side = THREE.DoubleSide;

        // Ensure materials receive and compute light correctly
        if (child.material) {
          child.material.needsUpdate = true;
          // Soften roughness if model materials exported as pitch dark metallics
          if ("roughness" in child.material) child.material.roughness = 0.6;
          if ("metalness" in child.material) child.material.metalness = 0.1;
        }
      }
    });
  }, [scene]);

  return (
    <Bounds fit clip observe maxDuration={0}>
      <primitive object={scene} />
    </Bounds>
  );
};

// ─── Item view component ─────────────────────────────────
const ItemView = ({ shoe }: { shoe: ShoeType }) => {
  const [selectedSizes, setSelectedSizes] = useState<number[]>([]);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const toggleSize = (size: number) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
    );
  };

  return (
    <div className={styles.itemView}>
      {/* ─── Left — 3D viewer or image fallback ────── */}
      <div className={styles.viewer} style={{ backgroundColor: shoe.color }}>
        {shoe.model ? (
          <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
            <Suspense fallback={<ModelLoaderR3F />}>
              <ShoeModel modelPath={shoe.model} />
            </Suspense>

            {/* lighting */}
            <ambientLight intensity={2} />
            <directionalLight position={[0, 0, 5]} intensity={2} />
            <directionalLight position={[5, 5, 5]} intensity={2} />
            <directionalLight position={[-5, 3, -5]} intensity={1.2} />

            {/* rotate left/right only */}
            <OrbitControls
              enablePan={false}
              enableZoom={false}
              minPolarAngle={Math.PI / 2}
              maxPolarAngle={Math.PI / 2}
            />
          </Canvas>
        ) : (
          <img
            src={shoe.img}
            alt={shoe.name}
            className={styles.fallbackImage}
          />
        )}
      </div>

      {/* ─── Right — product info ────────────────────── */}
      <div className={styles.productInfo}>
        <h1 className={styles.productName}>{shoe.name}</h1>
        <p className={styles.productPrice}>${shoe.price}</p>
        <p className={styles.productDescription}>{shoe.description}</p>

        {/* ─── Size selection ──────────────────────── */}
        <div className={styles.sizeSection}>
          <div className={styles.sizeLabelRow}>
            <p className={styles.sizeLabel}>Select Size</p>
            <button
              className={styles.sizeGuideBtn}
              onClick={() => setSizeGuideOpen(true)}
            >
              Size Guide
            </button>
          </div>

          <div className={styles.sizeGrid}>
            {shoe.sizes.map((size) => (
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

        {/* ─── Add to cart ─────────────────────────── */}
        <AddToCartBtn shoe={shoe} selectedSizes={selectedSizes} />
      </div>

      {/* ─── Size guide modal ────────────────────── */}
      <SizeGuide
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />
    </div>
  );
};

export default ItemView;
