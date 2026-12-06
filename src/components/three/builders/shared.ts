import * as THREE from "three";

export interface SceneOptions {
  wireframe?: boolean;
  exploded?: boolean;
  scanActive?: boolean;
  boost?: number;
}

export interface SceneController {
  root: THREE.Group;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  update: (
    elapsed: number,
    delta: number,
    pointer: { x: number; y: number },
    options: SceneOptions
  ) => void;
}

export function applyWireframeState(root: THREE.Object3D, wireframe: boolean) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const materials = Array.isArray(obj.material)
        ? obj.material
        : [obj.material];
      for (const mat of materials) {
        if (
          mat instanceof THREE.MeshStandardMaterial ||
          mat instanceof THREE.MeshPhysicalMaterial ||
          mat instanceof THREE.MeshBasicMaterial
        ) {
          if (mat.userData.baseWireframe === undefined) {
            mat.userData.baseWireframe = mat.wireframe;
          }
          mat.wireframe = wireframe ? true : Boolean(mat.userData.baseWireframe);
        }
      }
    }
  });
}

export function createMetallicPalette() {
  return {
    navyArmor: new THREE.MeshStandardMaterial({
      color: 0x0b2244,
      metalness: 0.72,
      roughness: 0.28,
    }),
    silverAlloy: new THREE.MeshStandardMaterial({
      color: 0xbfc8d4,
      metalness: 0.88,
      roughness: 0.22,
    }),
    darkSilicon: new THREE.MeshStandardMaterial({
      color: 0x09111f,
      metalness: 0.45,
      roughness: 0.52,
    }),
    goldPin: new THREE.MeshStandardMaterial({
      color: 0xe2b755,
      metalness: 0.92,
      roughness: 0.2,
    }),
    electricBlue: new THREE.MeshStandardMaterial({
      color: 0x1677d2,
      emissive: 0x1677d2,
      emissiveIntensity: 1.35,
      metalness: 0.3,
      roughness: 0.25,
    }),
    cyanGlow: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.5,
      metalness: 0.2,
      roughness: 0.2,
    }),
    heroRed: new THREE.MeshStandardMaterial({
      color: 0xb51f35,
      emissive: 0xb51f35,
      emissiveIntensity: 1.15,
      metalness: 0.4,
      roughness: 0.25,
    }),
    emeraldGlow: new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 1.1,
      metalness: 0.2,
      roughness: 0.3,
    }),
  };
}
