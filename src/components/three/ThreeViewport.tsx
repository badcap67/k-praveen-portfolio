"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buildAuthCoreScene, buildHeroScene } from "./builders/authHeroScenes";
import { buildLabScene, type LabModelId } from "./builders/labScenes";
import {
  buildCapGateScene,
  buildForestGuardScene,
  buildRegenerativeSwitchScene,
  buildSmartFarmScene,
} from "./builders/projectScenes";
import {
  applyWireframeState,
  type SceneController,
  type SceneOptions,
} from "./builders/shared";

export type ThreeSceneKind =
  | "auth-core"
  | "hero"
  | "cap-gate"
  | "smartfarm"
  | "forestguard"
  | "regenerative-switch"
  | "esp32"
  | "robotics"
  | "pcb"
  | `lab-${LabModelId}`;

export interface ThreeViewportHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
}

interface ThreeViewportProps {
  sceneKind: ThreeSceneKind;
  className?: string;
  enableOrbit?: boolean;
  enableZoom?: boolean;
  autoPauseOffscreen?: boolean;
  options?: SceneOptions;
  ariaLabel?: string;
  onControllerReady?: (handle: ThreeViewportHandle | null) => void;
}

function createSceneByKind(kind: ThreeSceneKind): SceneController {
  if (kind === "auth-core") return buildAuthCoreScene();
  if (kind === "hero") return buildHeroScene();
  if (kind === "cap-gate") return buildCapGateScene();
  if (kind === "smartfarm") return buildSmartFarmScene();
  if (kind === "forestguard") return buildForestGuardScene();
  if (kind === "regenerative-switch") return buildRegenerativeSwitchScene();
  if (kind === "esp32") return buildLabScene("esp32");
  if (kind === "robotics") return buildLabScene("robotics");
  if (kind === "pcb") return buildLabScene("pcb");
  if (kind.startsWith("lab-")) {
    const labId = kind.slice(4) as LabModelId;
    return buildLabScene(labId);
  }
  return buildHeroScene();
}

export function ThreeViewport({
  sceneKind,
  className = "",
  enableOrbit = true,
  enableZoom = false,
  autoPauseOffscreen = true,
  options = {},
  ariaLabel = "Interactive 3D engineering model",
  onControllerReady,
}: ThreeViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const optionsRef = useRef<SceneOptions>(options);
  optionsRef.current = options;
  const onControllerReadyRef = useRef(onControllerReady);
  onControllerReadyRef.current = onControllerReady;

  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      onControllerReadyRef.current?.(null);
      return;
    }

    setWebglUnavailable(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const width = Math.max(container.clientWidth, 160);
    const height = Math.max(container.clientHeight, 160);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.setAttribute("aria-label", ariaLabel);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const controller = createSceneByKind(sceneKind);
    scene.add(controller.root);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...controller.cameraPosition);

    // Patriotic futuristic lighting rig: Navy ambient, cool silver key, electric blue & heroic red rim lights
    const ambientLight = new THREE.AmbientLight(0xdce6f5, 0.9);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(4.5, 6.0, 5.0);

    const blueRim = new THREE.PointLight(0x1677d2, 3.6, 18);
    blueRim.position.set(-4.0, 2.2, 3.5);

    const redRim = new THREE.PointLight(0xb51f35, 2.9, 16);
    redRim.position.set(4.2, -1.8, -2.8);

    scene.add(ambientLight, keyLight, blueRim, redRim);

    let controls: OrbitControls | null = null;
    if (enableOrbit) {
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.enableZoom = enableZoom;
      controls.minDistance = 2.1;
      controls.maxDistance = 10.5;
      controls.target.set(...controller.cameraTarget);
      controls.update();
    } else {
      camera.lookAt(...controller.cameraTarget);
    }

    onControllerReadyRef.current?.({
      zoomIn: () => {
        if (!controls) return;
        const dir = new THREE.Vector3()
          .subVectors(camera.position, controls.target)
          .multiplyScalar(0.84);
        if (dir.length() >= controls.minDistance) {
          camera.position.copy(controls.target).add(dir);
          controls.update();
        }
      },
      zoomOut: () => {
        if (!controls) return;
        const dir = new THREE.Vector3()
          .subVectors(camera.position, controls.target)
          .multiplyScalar(1.18);
        if (dir.length() <= controls.maxDistance) {
          camera.position.copy(controls.target).add(dir);
          controls.update();
        }
      },
      resetView: () => {
        camera.position.set(...controller.cameraPosition);
        if (controls) {
          controls.target.set(...controller.cameraTarget);
          controls.update();
        }
      },
    });

    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 100);
        const h = Math.max(Math.floor(entry.contentRect.height), 100);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer?.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    let isVisible = true;
    let intersectionObserver: IntersectionObserver | null = null;
    if (autoPauseOffscreen && typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: "160px" }
      );
      intersectionObserver.observe(container);
    }

    let lastWireframe = Boolean(optionsRef.current.wireframe);
    applyWireframeState(controller.root, lastWireframe);

    let animId = 0;
    let lastTime: number | null = null;
    let startTime: number | null = null;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      if (!isVisible || !renderer) return;

      if (startTime === null) {
        startTime = now;
        lastTime = now;
      }

      const delta = Math.max(0, Math.min((now - (lastTime ?? now)) / 1000, 0.05));
      const elapsed = Math.max(0, (now - startTime) / 1000);
      lastTime = now;

      const currentWire = Boolean(optionsRef.current.wireframe);
      if (currentWire !== lastWireframe) {
        applyWireframeState(controller.root, currentWire);
        lastWireframe = currentWire;
      }

      controller.update(elapsed, delta, pointer, optionsRef.current);
      controls?.update();
      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("pointermove", handlePointerMove);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      controls?.dispose();
      onControllerReadyRef.current?.(null);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      renderer?.dispose();
      if (renderer?.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [sceneKind, enableOrbit, enableZoom, autoPauseOffscreen, ariaLabel]);

  if (webglUnavailable) {
    return (
      <div
        className={`relative flex items-center justify-center rounded-xl border border-silver-400/20 bg-navy-900/70 p-4 text-center ${className}`}
      >
        <div className="space-y-2">
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-2 border-sky-400/40 border-t-sky-400" />
          <p className="font-mono text-xs uppercase tracking-widest text-slate-300">
            Interactive Schematic Mode
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full select-none ${enableOrbit ? "cursor-grab active:cursor-grabbing" : ""} ${className}`}
    />
  );
}
