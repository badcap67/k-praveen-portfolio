import * as THREE from "three";
import { createMetallicPalette, type SceneController } from "./shared";

export function buildAuthCoreScene(): SceneController {
  const root = new THREE.Group();
  const pal = createMetallicPalette();

  const coreGroup = new THREE.Group();
  root.add(coreGroup);

  // Outer machined icosahedral shell
  const outerGeo = new THREE.IcosahedronGeometry(1.32, 0);
  const outerWireMat = new THREE.MeshStandardMaterial({
    color: 0xbfc8d4,
    metalness: 0.92,
    roughness: 0.18,
    wireframe: true,
  });
  const outerShell = new THREE.Mesh(outerGeo, outerWireMat);
  coreGroup.add(outerShell);

  // Faceted metallic inner dodecahedron
  const innerPoly = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.84, 0),
    new THREE.MeshStandardMaterial({
      color: 0x0c2548,
      metalness: 0.84,
      roughness: 0.24,
      flatShading: true,
    })
  );
  coreGroup.add(innerPoly);

  // Glowing electric-blue quantum core
  const energyCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.46, 1),
    pal.cyanGlow.clone()
  );
  coreGroup.add(energyCore);

  // Concentric counter-rotating gyroscopic calibration rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.032, 16, 96),
    pal.silverAlloy
  );
  ring1.rotation.x = Math.PI * 0.35;
  coreGroup.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.022, 16, 96),
    pal.electricBlue
  );
  ring2.rotation.y = Math.PI * 0.42;
  coreGroup.add(ring2);

  const ring3 = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.018, 12, 84),
    pal.heroRed
  );
  ring3.rotation.x = -Math.PI * 0.28;
  ring3.rotation.z = Math.PI * 0.2;
  coreGroup.add(ring3);

  // Radial calibration node markers on ring 1
  const nodeGeo = new THREE.SphereGeometry(0.065, 12, 12);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const marker = new THREE.Mesh(
      nodeGeo,
      i % 2 === 0 ? pal.cyanGlow : pal.heroRed
    );
    marker.position.set(Math.cos(angle) * 1.75, Math.sin(angle) * 1.75, 0);
    ring1.add(marker);
  }

  // Subtle particle field
  const particleCount = 320;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const blueColor = new THREE.Color(0x38bdf8);
  const redColor = new THREE.Color(0xb51f35);
  const silverColor = new THREE.Color(0xbfc8d4);

  for (let i = 0; i < particleCount; i++) {
    const r = 3.2 + ((i * 37) % 100) * 0.045;
    const theta = i * 2.39996;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / particleCount);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
    positions[i * 3 + 2] = r * Math.cos(phi);

    const chosen = i % 7 === 0 ? redColor : i % 3 === 0 ? blueColor : silverColor;
    colors[i * 3] = chosen.r;
    colors[i * 3 + 1] = chosen.g;
    colors[i * 3 + 2] = chosen.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
    })
  );
  root.add(particles);

  return {
    root,
    cameraPosition: [0, 0.25, 6.2],
    cameraTarget: [0, 0, 0],
    update(elapsed, delta, pointer, options) {
      const speed = 1 + (options.boost ?? 0) * 3.2;
      outerShell.rotation.y += delta * 0.35 * speed;
      outerShell.rotation.x += delta * 0.18 * speed;

      innerPoly.rotation.y -= delta * 0.45 * speed;
      innerPoly.rotation.z += delta * 0.22 * speed;

      energyCore.rotation.y += delta * 0.8 * speed;
      const pulse = 1 + Math.sin(elapsed * 2.6) * 0.08;
      energyCore.scale.setScalar(pulse);

      ring1.rotation.z += delta * 0.4 * speed;
      ring2.rotation.x += delta * 0.32 * speed;
      ring3.rotation.y -= delta * 0.28 * speed;

      particles.rotation.y = elapsed * 0.04;
      coreGroup.position.x = THREE.MathUtils.lerp(
        coreGroup.position.x,
        pointer.x * 0.28,
        0.05
      );
      coreGroup.position.y = THREE.MathUtils.lerp(
        coreGroup.position.y,
        pointer.y * 0.22,
        0.05
      );
    },
  };
}

export function buildHeroScene(): SceneController {
  const root = new THREE.Group();
  const pal = createMetallicPalette();

  // Tilted futuristic telemetry plane
  const gridGroup = new THREE.Group();
  gridGroup.position.set(1.2, -0.35, -0.6);
  gridGroup.rotation.x = -0.32;
  gridGroup.rotation.z = 0.08;
  root.add(gridGroup);

  const gridHelper = new THREE.GridHelper(16, 28, 0x1677d2, 0x12325c);
  gridHelper.position.y = -1.6;
  gridGroup.add(gridHelper);

  // Orbital aerospace telemetry assembly
  const orbital = new THREE.Group();
  orbital.position.set(1.85, 0.2, 0.3);
  root.add(orbital);

  const coreSphere = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.95, 1),
    new THREE.MeshStandardMaterial({
      color: 0x0b2548,
      metalness: 0.85,
      roughness: 0.2,
      wireframe: true,
    })
  );
  orbital.add(coreSphere);

  const innerBeacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    pal.electricBlue
  );
  orbital.add(innerBeacon);

  const orbitRingA = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.026, 16, 96),
    pal.silverAlloy
  );
  orbitRingA.rotation.x = Math.PI * 0.38;
  orbital.add(orbitRingA);

  const orbitRingB = new THREE.Mesh(
    new THREE.TorusGeometry(1.92, 0.018, 12, 96),
    pal.heroRed
  );
  orbitRingB.rotation.y = Math.PI * 0.3;
  orbitRingB.rotation.x = -Math.PI * 0.2;
  orbital.add(orbitRingB);

  const satellites: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const sat = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 0.14),
      i % 2 === 0 ? pal.cyanGlow : pal.heroRed
    );
    orbital.add(sat);
    satellites.push(sat);
  }

  // Atmospheric floating telemetry nodes
  const motesCount = 240;
  const pos = new Float32Array(motesCount * 3);
  for (let i = 0; i < motesCount; i++) {
    pos[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 14;
    pos[i * 3 + 1] = (((i * 41) % 100) / 100 - 0.5) * 7;
    pos[i * 3 + 2] = (((i * 89) % 100) / 100 - 0.5) * 8 - 1.5;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      color: 0x7dd3fc,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
    })
  );
  root.add(motes);

  return {
    root,
    cameraPosition: [0, 0.4, 6.4],
    cameraTarget: [0.4, 0, 0],
    update(elapsed, delta, pointer) {
      coreSphere.rotation.y += delta * 0.25;
      coreSphere.rotation.x += delta * 0.12;
      innerBeacon.rotation.y -= delta * 0.65;
      orbitRingA.rotation.z += delta * 0.3;
      orbitRingB.rotation.z -= delta * 0.22;

      satellites.forEach((sat, idx) => {
        const angle = elapsed * 0.75 + (idx * Math.PI) / 2;
        sat.position.set(
          Math.cos(angle) * 1.92,
          Math.sin(angle * 0.7) * 0.65,
          Math.sin(angle) * 1.92
        );
        sat.rotation.y += delta;
      });

      motes.rotation.y = elapsed * 0.025;
      orbital.rotation.y = THREE.MathUtils.lerp(
        orbital.rotation.y,
        pointer.x * 0.32,
        0.04
      );
      orbital.rotation.x = THREE.MathUtils.lerp(
        orbital.rotation.x,
        -pointer.y * 0.22,
        0.04
      );
    },
  };
}
