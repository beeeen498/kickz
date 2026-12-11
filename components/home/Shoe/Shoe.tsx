"use client";

import { useEffect, useMemo, useRef, useState, Suspense } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { useGLTF, OrbitControls, Bounds, Center, Html } from "@react-three/drei";
import * as THREE from "three";
import { ShoeType } from "@/types/index";
import styles from "./Shoe.module.scss";

interface ShoeModelProps {
  modelPath: string;
}

const CameraLight = () => {
  const { camera } = useThree();
  return (
    <directionalLight target={camera} position={[0, 0, 0]} intensity={2} />
  );
};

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
            border: "3px solid rgba(255,255,255,0.2)",
            borderTopColor: "white",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <p
          style={{
            fontSize: "14px",
            fontWeight: 600,
            color: "rgba(255,255,255,0.6)",
            margin: 0,
          }}
        >
          Loading model...
        </p>
      </div>
    </Html>
  );
};

// drei <Bounds> moves the camera on the 2nd frame after fitting (even with
// maxDuration={0}), so a new model's first frame was drawn from the starting
// camera: a visible twitch. Keep the model hidden until the camera is in place.
const FRAMES_UNTIL_CAMERA_FITTED = 2;

const ShowAfterCameraFit = ({ children }: { children: React.ReactNode }) => {
  const group = useRef<THREE.Group>(null);
  const frames = useRef(0);

  useFrame(() => {
    if (!group.current || group.current.visible) return;
    frames.current += 1;
    if (frames.current >= FRAMES_UNTIL_CAMERA_FITTED) {
      group.current.visible = true;
    }
  });

  return (
    <group ref={group} visible={false}>
      {children}
    </group>
  );
};

const ShoeModel = ({ modelPath }: ShoeModelProps) => {
  const { scene } = useGLTF(modelPath);

  // useGLTF shares one cached scene per file with every viewer: work on a copy,
  // so this viewer never moves or restyles the shared one (#31)
  const { model, materials } = useMemo(() => {
    const copy = scene.clone(true); // clones meshes, but they still share materials
    // one copy per original material, so meshes that shared one still share it
    const copies = new Map<THREE.Material, THREE.Material>();
    const doubleSided = (material: THREE.Material) => {
      let materialCopy = copies.get(material);
      if (!materialCopy) {
        materialCopy = material.clone();
        // the negative scale below turns faces inside out: draw both sides
        materialCopy.side = THREE.DoubleSide;
        copies.set(material, materialCopy);
      }
      return materialCopy;
    };
    copy.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = Array.isArray(child.material)
          ? child.material.map(doubleSided)
          : doubleSided(child.material);
      }
    });
    return { model: copy, materials: [...copies.values()] };
  }, [scene]);

  // R3F does not dispose objects passed to <primitive>: free our copies on close
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);

  // <Center> centers the model (after rotation and scale) before <Bounds> fits
  // the camera to it; centering in a useEffect ran too late on first open (#31).
  // precise={false}: measure the same (loose) box as <Bounds>, so both agree the
  // center is (0,0,0), where OrbitControls aims. Otherwise every Bounds re-fit
  // (on each scroll, via `observe`) aims the camera elsewhere for one frame.
  return (
    <Bounds fit clip observe maxDuration={0}>
      <ShowAfterCameraFit>
        <Center precise={false}>
          <primitive
            rotation={[0, -Math.PI / -1, -0.45]}
            scale={[-1, 1, 1]}
            object={model}
          />
        </Center>
      </ShowAfterCameraFit>
    </Bounds>
  );
};

const DragHint = ({ visible }: { visible: boolean }) => {
  return (
    <Html center style={{ pointerEvents: "none" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          color: "white",
          fontSize: "16px",
          fontWeight: 500,
          opacity: visible ? 1 : 0,
          transition: "opacity 0.5s ease",
          whiteSpace: "nowrap",
          backgroundColor: "rgba(0, 0, 0, 0.7)",
          padding: "12px 24px",
          borderRadius: "50px",
        }}
      >
        <span style={{ fontSize: "24px" }}>←</span>
        <span>Drag to rotate</span>
        <span style={{ fontSize: "24px" }}>→</span>
      </div>
    </Html>
  );
};

const Shoe = ({ shoe }: { shoe: ShoeType }) => {
  const [showHint, setShowHint] = useState(true);

  return (
    <div className={styles.shoeCanvas} style={{ backgroundColor: shoe.color }}>
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <Suspense fallback={<ModelLoaderR3F />}>
          <ShoeModel modelPath={shoe.model} />

          {/* drag hint — fades out when user starts rotating */}
          <DragHint visible={showHint} />

          {/* lighting */}
          <ambientLight intensity={2} />
          <directionalLight position={[0, 0, 5]} intensity={2} />
          <directionalLight position={[5, 5, 5]} intensity={2} />
          <directionalLight position={[-5, 3, -5]} intensity={1.2} />

          {/* user controls — rotate only */}
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            onStart={() => setShowHint(false)}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Shoe;
