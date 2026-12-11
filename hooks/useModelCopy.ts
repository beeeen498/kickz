import { useEffect, useMemo } from "react";
import * as THREE from "three";

// useGLTF caches one scene per model file and shares it with every viewer.
// A viewer that moves, recolors or restyles that scene changes the shoe for
// every other page too (#31, #32). Viewers work on a copy instead.

/** Makes the material for one mesh of the copy, from the mesh's original material. */
export type NewMaterial = (original: THREE.Material) => THREE.Material;

/**
 * Copy a shared scene: new objects (so moving them is safe) and a new material
 * for every mesh (so restyling one mesh never changes another, or the shared
 * scene). Textures stay shared: they are never changed, and are the big part.
 */
export function copyModel(scene: THREE.Object3D, newMaterial: NewMaterial) {
  const model = scene.clone(true); // clones objects, but they still share materials
  const materials: THREE.Material[] = [];
  const replace = (original: THREE.Material) => {
    const material = newMaterial(original);
    materials.push(material);
    return material;
  };
  model.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.material = Array.isArray(child.material)
        ? child.material.map(replace)
        : replace(child.material);
    }
  });
  return { model, materials };
}

/**
 * A private copy of a shared scene, made once per scene; its materials are
 * freed when the viewer closes (R3F does not dispose <primitive> objects).
 * Pass a `newMaterial` defined outside the component, so it never changes.
 */
export function useModelCopy(scene: THREE.Object3D, newMaterial: NewMaterial) {
  const { model, materials } = useMemo(
    () => copyModel(scene, newMaterial),
    [scene, newMaterial],
  );
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);
  return model;
}
