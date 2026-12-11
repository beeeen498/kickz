"use client";

import { useEffect, useRef, Suspense } from "react";
import { Canvas, useThree, useFrame, type RootState } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useGLTF, OrbitControls, Html, Center } from "@react-three/drei";
import { MeshPart } from "@/data/meshParts";
import { useModelCopy, type MakeMaterial } from "@/hooks/useModelCopy";
import * as THREE from "three";

// ─── Props ───────────────────────────────────────────────
interface CustomizableShoeProps {
  meshParts: MeshPart[];
  selectedPart: string | null;
  highlightedPart: string | null;
  onStoreReady: (store: RootState) => void;
}

// ─── Camera animator — smoothly moves orbit target to selected mesh ──
const CameraAnimator = ({
  selectedPart,
  meshParts,
}: {
  selectedPart: string | null;
  meshParts: MeshPart[];
}) => {
  const cameraGoal = useRef(new THREE.Vector3(7, 0, 0));
  const isAnimating = useRef(false);
  const prevPart = useRef<string | null>(null);

  // camera and controls come from the frame state: three.js objects are meant
  // to be changed every frame (values returned by hooks are not)
  useFrame(({ camera, controls }) => {
    // part changed to a new selection
    if (selectedPart !== prevPart.current && controls) {
      if (selectedPart) {
        const part = meshParts.find((p) => p.name === selectedPart);
        if (part) {
          cameraGoal.current.set(...part.camera);
          isAnimating.current = true;
          (controls as OrbitControlsImpl).enabled = false;
        }
      } else {
        // reset — go back to initial position
        cameraGoal.current.set(7, 0, 0);
        isAnimating.current = true;
        (controls as OrbitControlsImpl).enabled = false;
      }
      prevPart.current = selectedPart;
    }

    if (!isAnimating.current) return;

    camera.position.lerp(cameraGoal.current, 0.1);
    camera.lookAt(0, 0, 0);

    if (camera.position.distanceTo(cameraGoal.current) < 0.01) {
      isAnimating.current = false;

      if (controls) {
        const orbitControls = controls as OrbitControlsImpl;
        orbitControls.target.set(0, 0, 0);
        orbitControls.enabled = true;
        orbitControls.update();
      }
    }
  });

  return null;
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

// every part starts grey, with its own clean material
const greyPart: MakeMaterial = () =>
  new THREE.MeshStandardMaterial({
    color: "#808080",
    roughness: 0.5,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });

// ─── 3D shoe model ───────────────────────────────────────
const ShoeModel = ({
  meshParts,
  selectedPart,
  highlightedPart,
}: CustomizableShoeProps) => {
  const { scene } = useGLTF("/assets/3d-models/create-shoe/custom-shoe.glb");
  // a copy with its own material per part: colors never leak between parts,
  // or into the cached scene (#32)
  const model = useModelCopy(scene, greyPart);

  // ─── Apply colors when meshParts change ────────────
  useEffect(() => {
    model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const part = meshParts.find((p) => p.name === child.name);
        if (part) {
          (child.material as THREE.MeshStandardMaterial).color.set(part.color);
        }
      }
    });
  }, [model, meshParts]);

  // ─── Highlight selected mesh ───────────────────────
  useEffect(() => {
    model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const part = meshParts.find((p) => p.name === child.name);
        if (!part) return;

        const mat = child.material as THREE.MeshStandardMaterial;
        if (child.name === highlightedPart) {
          mat.emissive.set(0xffa500);
          mat.emissiveIntensity = 0.6;
        } else {
          mat.emissive.set(0x000000);
          mat.emissiveIntensity = 0;
        }
      }
    });
  }, [highlightedPart, model, meshParts]);

  return (
    <>
      <CameraAnimator selectedPart={selectedPart} meshParts={meshParts} />
      <Center precise={false}>
        <primitive object={model} />
      </Center>
    </>
  );
};

// ─── Hands the 3D state to the parent (used for the cart screenshot) ──
// Defined outside CustomizableShoe: a component defined inside another one is
// a new component on every render, so React would remount it each time
const StoreExposer = ({ onReady }: { onReady: (store: RootState) => void }) => {
  const store = useThree();
  useEffect(() => {
    onReady(store);
  }, [store, onReady]);
  return null;
};

// ─── Canvas wrapper ──────────────────────────────────────
const CustomizableShoe = (props: CustomizableShoeProps) => {
  return (
    <Canvas
      camera={{ position: [7, 0, 0], fov: 40 }}
      gl={{ preserveDrawingBuffer: true }}
    >
      <Suspense fallback={<ModelLoaderR3F />}>
        <ShoeModel {...props} />
        <StoreExposer onReady={props.onStoreReady} />

        {/* lighting */}
        <ambientLight intensity={2} />
        <directionalLight position={[0, 0, 5]} intensity={2} />
        <directionalLight position={[5, 5, 5]} intensity={2} />
        <directionalLight position={[-5, 3, -5]} intensity={1.2} />

        {/* user controls — rotate only */}
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minDistance={7}
          maxDistance={7}
          makeDefault
        />
      </Suspense>
    </Canvas>
  );
};

export default CustomizableShoe;
