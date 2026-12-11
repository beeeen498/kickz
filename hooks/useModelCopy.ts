import { useEffect, useMemo } from "react";
import * as THREE from "three";

// useGLTF caches one scene per model file and shares it with every viewer.
// A viewer that moves, recolors or restyles that scene changes the shoe for
// every other page too (#31, #32). Viewers work on a copy instead.

/**
 * Makes the material for one mesh of the copy, from the mesh's original
 * material. Define it outside the component: a new function on every render
 * would make a new copy of the model on every render.
 */
export type MakeMaterial = (original: THREE.Material) => THREE.Material;

/** The original material, drawn from both sides. */
export const doubleSidedCopy: MakeMaterial = (original) => {
  const material = original.clone();
  material.side = THREE.DoubleSide;
  return material;
};

/**
 * Copy a shared scene: new objects (so moving them is safe) and a new material
 * for every mesh (so restyling one mesh never changes another, or the shared
 * scene). Textures stay shared: they are never changed, and are the big part.
 */
export function copyModel(scene: THREE.Object3D, makeMaterial: MakeMaterial) {
  const model = scene.clone(true); // clones objects, but they still share materials
  const materials: THREE.Material[] = [];
  const replace = (original: THREE.Material) => {
    const material = makeMaterial(original);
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
 */
export function useModelCopy(
  scene: THREE.Object3D,
  makeMaterial: MakeMaterial,
) {
  const { model, materials } = useMemo(
    () => copyModel(scene, makeMaterial),
    [scene, makeMaterial],
  );
  // In development, React StrictMode runs this cleanup once right after the
  // first mount, while the copy is still shown. That is safe: dispose() only
  // frees the GPU copy, and three.js re-uploads a material when it is drawn again.
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);
  return model;
}
