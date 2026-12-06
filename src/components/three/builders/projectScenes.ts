import * as THREE from "three";
import { createMetallicPalette, type SceneController } from "./shared";

export function buildCapGateScene(): SceneController {
  const root = new THREE.Group();
  const pal = createMetallicPalette();

  // Base platform
  const basePlate = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.16, 2.5),
    pal.darkSilicon
  );
  basePlate.position.y = -1.15;
  root.add(basePlate);

  // Entry threshold strip
  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.04, 0.35),
    pal.electricBlue
  );
  threshold.position.set(0, -1.05, 0);
  root.add(threshold);

  // Left & Right brushed metallic pillars
  const pillarGeo = new THREE.BoxGeometry(0.28, 2.25, 0.34);
  const leftPillar = new THREE.Mesh(pillarGeo, pal.navyArmor);
  leftPillar.position.set(-1.35, -0.02, 0);
  root.add(leftPillar);

  const rightPillar = new THREE.Mesh(pillarGeo, pal.navyArmor);
  rightPillar.position.set(1.35, -0.02, 0);
  root.add(rightPillar);

  // Top lintel beam
  const topBeam = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.26, 0.42),
    pal.silverAlloy
  );
  topBeam.position.set(0, 1.15, 0);
  root.add(topBeam);

  // Mounted ESP32 controller enclosure on right pillar
  const espBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.68, 0.38),
    new THREE.MeshStandardMaterial({
      color: 0x0d2d52,
      metalness: 0.4,
      roughness: 0.45,
    })
  );
  espBoard.position.set(1.52, 0.25, 0);
  root.add(espBoard);

  // Metallic RF shield on ESP32
  const rfShield = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.24, 0.24),
    pal.silverAlloy
  );
  rfShield.position.set(1.6, 0.38, 0);
  root.add(rfShield);

  // INA219 power monitor module below ESP32
  const inaModule = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.24, 0.26),
    pal.electricBlue
  );
  inaModule.position.set(1.52, -0.32, 0);
  root.add(inaModule);

  // PIR Motion Sensor Dome mounted centered under top beam
  const pirHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.1, 20),
    pal.silverAlloy
  );
  pirHousing.position.set(0, 1.0, 0);
  root.add(pirHousing);

  const pirDome = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.17,
      18,
      12,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.5
    ),
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.88,
    })
  );
  pirDome.rotation.x = Math.PI;
  pirDome.position.set(0, 0.96, 0);
  root.add(pirDome);

  // PIR Detection Beam Cone
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const pirBeam = new THREE.Mesh(
    new THREE.ConeGeometry(1.15, 2.0, 28, 1, true),
    coneMat
  );
  pirBeam.position.set(0, -0.05, 0);
  root.add(pirBeam);

  // Status LEDs (Blue, Emerald, Hero Red) on Left Pillar
  const ledRedMat = pal.heroRed.clone();
  const ledBlueMat = pal.cyanGlow.clone();
  const ledGreenMat = pal.emeraldGlow.clone();

  const ledGeo = new THREE.SphereGeometry(0.065, 14, 14);
  const ledRed = new THREE.Mesh(ledGeo, ledRedMat);
  ledRed.position.set(-1.35, 0.65, 0.2);
  const ledBlue = new THREE.Mesh(ledGeo, ledBlueMat);
  ledBlue.position.set(-1.35, 0.45, 0.2);
  const ledGreen = new THREE.Mesh(ledGeo, ledGreenMat);
  ledGreen.position.set(-1.35, 0.25, 0.2);
  root.add(ledRed, ledBlue, ledGreen);

  // Buzzer transducer + sound wave ring
  const buzzer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.08, 20),
    pal.darkSilicon
  );
  buzzer.rotation.z = Math.PI / 2;
  buzzer.position.set(-1.51, 0.55, 0);
  root.add(buzzer);

  const waveMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide,
  });
  const soundRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.23, 32), waveMat);
  soundRing.rotation.y = Math.PI / 2;
  soundRing.position.set(-1.58, 0.55, 0);
  root.add(soundRing);

  // Animated student pass marker moving through gate
  const walker = new THREE.Group();
  const walkerBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.18, 0.55, 8, 16),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x1677d2,
      emissiveIntensity: 0.7,
      transparent: true,
      opacity: 0.78,
    })
  );
  walkerBody.position.y = -0.5;
  const walkerHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 14, 14),
    pal.silverAlloy
  );
  walkerHead.position.y = 0.05;
  walker.add(walkerBody, walkerHead);
  root.add(walker);

  return {
    root,
    cameraPosition: [3.3, 1.5, 4.4],
    cameraTarget: [0, 0, 0],
    update(elapsed, delta, _pointer, options) {
      const cycle = ((elapsed * (options.scanActive ? 1.1 : 0.65)) % 4) - 2; // -2 to +2
      walker.position.z = cycle;

      const detected = Math.abs(cycle) < 0.75 || Boolean(options.scanActive);

      if (detected) {
        coneMat.color.setHex(0x22c55e);
        coneMat.opacity = 0.28 + Math.sin(elapsed * 10) * 0.08;
        ledGreenMat.emissiveIntensity = 2.2;
        ledBlueMat.emissiveIntensity = 1.6;
        ledRedMat.emissiveIntensity = 0.25;
        threshold.material = pal.emeraldGlow;
        const ringScale = 1 + ((elapsed * 2.5) % 1.6);
        soundRing.scale.setScalar(ringScale);
        waveMat.opacity = Math.max(0, 0.85 - ((elapsed * 2.5) % 1.6) * 0.5);
        waveMat.color.setHex(0x22c55e);
      } else {
        coneMat.color.setHex(0x38bdf8);
        coneMat.opacity = 0.12;
        ledGreenMat.emissiveIntensity = 0.25;
        ledBlueMat.emissiveIntensity = 1.1;
        ledRedMat.emissiveIntensity = 0.9;
        threshold.material = pal.electricBlue;
        soundRing.scale.setScalar(1);
        waveMat.opacity = 0.15;
        waveMat.color.setHex(0x38bdf8);
      }

      root.rotation.y += delta * 0.12;
    },
  };
}

export function buildSmartFarmScene(): SceneController {
  const root = new THREE.Group();
  const pal = createMetallicPalette();

  // Layered soil cutaway strata
  const bedrock = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.35, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 })
  );
  bedrock.position.y = -0.95;

  const subsoil = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.32, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.85 })
  );
  subsoil.position.y = -0.61;

  const topsoil = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.24, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.82 })
  );
  topsoil.position.y = -0.33;

  // Farm turf surface patches
  const fieldPatch = new THREE.Mesh(
    new THREE.BoxGeometry(3.65, 0.06, 2.85),
    new THREE.MeshStandardMaterial({ color: 0x164e34, roughness: 0.78 })
  );
  fieldPatch.position.y = -0.18;
  root.add(bedrock, subsoil, topsoil, fieldPatch);

  // Crop rows & stylized plants
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.45 });
  const crops: THREE.Group[] = [];

  for (let row = -1; row <= 1; row++) {
    for (let col = -2; col <= 2; col++) {
      const plant = new THREE.Group();
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.045, 0.35, 8),
        stemMat
      );
      stem.position.y = 0.17;
      plant.add(stem);

      const leafA = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), leafMat);
      leafA.position.set(0.08, 0.28, 0);
      leafA.rotation.z = -0.6;

      const leafB = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), leafMat);
      leafB.position.set(-0.08, 0.24, 0.03);
      leafB.rotation.z = 0.65;

      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), leafMat);
      crown.position.y = 0.38;

      plant.add(leafA, leafB, crown);
      plant.position.set(col * 0.65, -0.16, row * 0.78);
      root.add(plant);
      crops.push(plant);
    }
  }

  // Metallic irrigation main manifold & lateral pipes
  const pipeMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.78,
    roughness: 0.26,
  });

  const mainPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 2.6, 12),
    pipeMat
  );
  mainPipe.rotation.x = Math.PI / 2;
  mainPipe.position.set(-1.62, -0.05, 0);
  root.add(mainPipe);

  const lateralZ = [-0.78, 0, 0.78];
  lateralZ.forEach((z) => {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 3.2, 10),
      pipeMat
    );
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, -0.08, z + 0.24);
    root.add(pipe);
  });

  // Animated water flow pulses traveling along irrigation lines
  const droplets: THREE.Mesh[] = [];
  const dropGeo = new THREE.SphereGeometry(0.055, 10, 10);
  for (let i = 0; i < 9; i++) {
    const drop = new THREE.Mesh(dropGeo, pal.cyanGlow);
    drop.userData.row = i % 3;
    drop.userData.offset = Math.floor(i / 3) * 1.1;
    root.add(drop);
    droplets.push(drop);
  }

  // Soil moisture sensor stakes
  for (const [sx, sz] of [
    [-0.95, -0.35],
    [0.95, 0.35],
  ]) {
    const stake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.65, 8),
      pal.silverAlloy
    );
    stake.position.set(sx, 0.05, sz);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), pal.cyanGlow);
    beacon.position.set(sx, 0.4, sz);
    root.add(stake, beacon);
  }

  // Floating Holographic AI & Weather Indicator Ring
  const aiRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.02, 12, 48),
    pal.electricBlue
  );
  aiRing.rotation.x = Math.PI / 2;
  aiRing.position.set(0, 1.05, 0);
  root.add(aiRing);

  const hudPlaneMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  const hudPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), hudPlaneMat);
  hudPanel.position.set(1.15, 0.95, -0.65);
  hudPanel.rotation.y = -0.35;
  root.add(hudPanel);

  const weatherOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    pal.heroRed
  );
  weatherOrb.position.set(0, 1.05, 0);
  root.add(weatherOrb);

  return {
    root,
    cameraPosition: [3.4, 2.25, 4.2],
    cameraTarget: [0, 0, 0],
    update(elapsed, delta) {
      droplets.forEach((drop) => {
        const progress = ((elapsed * 1.3 + drop.userData.offset) % 3.2) - 1.6;
        const z = lateralZ[drop.userData.row] + 0.24;
        drop.position.set(progress, -0.08, z);
      });

      crops.forEach((plant, idx) => {
        plant.rotation.z = Math.sin(elapsed * 1.8 + idx) * 0.04;
      });

      aiRing.rotation.z += delta * 0.7;
      weatherOrb.rotation.y += delta * 1.2;
      weatherOrb.position.y = 1.05 + Math.sin(elapsed * 2.1) * 0.08;
      hudPanel.position.y = 0.95 + Math.cos(elapsed * 1.6) * 0.06;
      root.rotation.y += delta * 0.1;
    },
  };
}

export function buildForestGuardScene(): SceneController {
  const root = new THREE.Group();
  const pal = createMetallicPalette();

  // Contoured forest base
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.35, 0.35, 32),
    new THREE.MeshStandardMaterial({ color: 0x0e2a24, roughness: 0.85 })
  );
  baseDisc.position.y = -0.95;
  root.add(baseDisc);

  // Stylized low-poly pine trees around perimeter
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.9 });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.65,
    flatShading: true,
  });

  const treeCoords = [
    [-1.2, -0.6],
    [-0.75, 0.95],
    [0.95, 0.85],
    [1.35, -0.4],
    [-1.4, 0.35],
    [0.2, -1.2],
    [0.7, -1.0],
    [-0.35, -1.05],
  ];

  treeCoords.forEach(([x, z], idx) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 0.42, 6),
      trunkMat
    );
    trunk.position.y = 0.2;
    const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.65, 7), canopyMat);
    cone1.position.y = 0.58;
    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.52, 7), canopyMat);
    cone2.position.y = 0.92;
    tree.add(trunk, cone1, cone2);
    const s = 0.82 + (idx % 3) * 0.16;
    tree.scale.setScalar(s);
    tree.position.set(x, -0.78, z);
    root.add(tree);
  });

  // Central conceptual monitoring tower
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.11, 2.0, 12),
    pal.silverAlloy
  );
  mast.position.y = 0.18;
  root.add(mast);

  const solarPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.04, 0.42),
    pal.navyArmor
  );
  solarPanel.position.set(0.28, 0.92, 0);
  solarPanel.rotation.z = -0.35;
  root.add(solarPanel);

  const sensorHead = new THREE.Group();
  sensorHead.position.y = 1.25;
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), pal.cyanGlow);
  const scannerBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.08, 0.12),
    pal.silverAlloy
  );
  sensorHead.add(beacon, scannerBar);
  root.add(sensorHead);

  // Expanding conceptual scan rings
  const scanRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });
  const scanRing = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.56, 48),
    scanRingMat
  );
  scanRing.rotation.x = -Math.PI / 2;
  scanRing.position.y = 1.25;
  root.add(scanRing);

  return {
    root,
    cameraPosition: [3.4, 2.0, 4.1],
    cameraTarget: [0, 0.1, 0],
    update(elapsed, delta) {
      sensorHead.rotation.y += delta * 1.4;
      const expand = (elapsed * 0.9) % 3.2;
      scanRing.scale.setScalar(1 + expand);
      scanRingMat.opacity = Math.max(0, 0.6 - expand * 0.18);
      root.rotation.y += delta * 0.12;
    },
  };
}

export function buildRegenerativeSwitchScene(): SceneController {
  const root = new THREE.Group();
  const pal = createMetallicPalette();

  // Curved spinal/axon pathway strand
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.1, -0.65, 0.4),
    new THREE.Vector3(-0.9, -0.15, -0.3),
    new THREE.Vector3(0.0, 0.15, 0.25),
    new THREE.Vector3(1.0, 0.45, -0.2),
    new THREE.Vector3(2.1, 0.75, 0.35),
  ]);

  const axonMesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 64, 0.09, 14, false),
    new THREE.MeshStandardMaterial({
      color: 0x1677d2,
      emissive: 0x0d4f94,
      emissiveIntensity: 0.9,
      metalness: 0.3,
      roughness: 0.25,
    })
  );
  root.add(axonMesh);

  // Myelin sheath rings along the axon
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const pt = curve.getPoint(t);
    const tangent = curve.getTangent(t);
    const sheath = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.28, 16),
      new THREE.MeshStandardMaterial({
        color: 0xbfc8d4,
        metalness: 0.65,
        roughness: 0.25,
        transparent: true,
        opacity: 0.68,
      })
    );
    sheath.position.copy(pt);
    sheath.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
    root.add(sheath);
  }

  // Dual pathway molecular nodes (PTEN-mTOR & SOCS3-JAK-STAT)
  const pathwayClusterA = new THREE.Group();
  pathwayClusterA.position.set(-0.55, 0.8, 0);
  const ptenCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 0), pal.cyanGlow);
  const ptenRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.48, 0.02, 10, 48),
    pal.silverAlloy
  );
  pathwayClusterA.add(ptenCore, ptenRing);
  root.add(pathwayClusterA);

  const pathwayClusterB = new THREE.Group();
  pathwayClusterB.position.set(0.75, -0.55, 0.2);
  const socsCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), pal.heroRed);
  const socsRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.02, 10, 48),
    pal.silverAlloy
  );
  pathwayClusterB.add(socsCore, socsRing);
  root.add(pathwayClusterB);

  // Signal packets traveling along the regenerating axon
  const signalSpheres: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const packet = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 14),
      i % 2 === 0 ? pal.cyanGlow : pal.heroRed
    );
    packet.userData.offset = i * 0.25;
    root.add(packet);
    signalSpheres.push(packet);
  }

  return {
    root,
    cameraPosition: [0.4, 0.8, 4.4],
    cameraTarget: [0, 0.1, 0],
    update(elapsed, delta) {
      signalSpheres.forEach((pkt) => {
        const rawU = (elapsed * 0.28 + pkt.userData.offset) % 1;
        const u = THREE.MathUtils.clamp((rawU + 1) % 1, 0, 1);
        const pos = curve.getPoint(u);
        pkt.position.copy(pos);
      });

      pathwayClusterA.rotation.y += delta * 0.9;
      pathwayClusterA.rotation.x += delta * 0.45;
      pathwayClusterB.rotation.y -= delta * 0.8;
      pathwayClusterB.rotation.z += delta * 0.5;
      root.rotation.y += delta * 0.14;
    },
  };
}
