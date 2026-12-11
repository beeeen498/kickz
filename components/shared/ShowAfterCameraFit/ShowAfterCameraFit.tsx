"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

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

export default ShowAfterCameraFit;
