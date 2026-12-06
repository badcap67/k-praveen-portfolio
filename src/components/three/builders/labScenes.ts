import * as THREE from "three";
import { buildSmartFarmScene } from "./projectScenes";
import { createMetallicPalette, type SceneController } from "./shared";

export type LabModelId =
  | "esp32"
  | "smartfarm-lab"
  | "iot-rig"
  | "robotics"
  | "pcb";

export function buildEsp32BoardScene(): SceneController {
  const root = new THREE.Group();
  const pal = createMetallicPalette();
  const boardGroup = new THREE.Group();
  root.add(boardGroup);

  // Main matte navy PCB substrate
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.09, 3.25),
    new THREE.MeshStandardMaterial({
      color: 0x0a2140,
      metalness: 0.35,
      roughness: 0.5,
    })
  );
  boardGroup.add(pcb);

  // Gold edge accent pads
  const pcbTrace = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.095, 3.08),
    new THREE.MeshStandardMaterial({
      color: 0x1677d2,
      metalness: 0.55,
      roughness: 0.35,
      wireframe: true,
    })
  );
  boardGroup.add(pcbTrace);

  // Metallic ESP-WROOM RF Shield Can
  const shield = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.22, 1.18),
    pal.silverAlloy
  );
  shield.position.set(0, 0.15, -0.78);
  boardGroup.add(shield);

  // PCB Antenna meander strip at top edge
  const antenna = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.03, 0.32),
    pal.goldPin
  );
  antenna.position.set(0, 0.06, -1.46);
  boardGroup.add(antenna);

  // USB-C Connector shroud at bottom edge
  const usbPort = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.18, 0.42),
    pal.silverAlloy
  );
  usbPort.position.set(0, 0.12, 1.48);
  boardGroup.add(usbPort);

  // CP2102 UART bridge chip & AMS1117 regulator
  const uartChip = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.08, 0.32),
    pal.darkSilicon
  );
  uartChip.position.set(-0.22, 0.08, 0.72);
  const regulator = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.11, 0.26),
    pal.darkSilicon
  );
  regulator.position.set(0.32, 0.09, 0.78);
  boardGroup.add(uartChip, regulator);

  // EN & BOOT Tactile Pushbuttons
  for (const x of [-0.46, 0.46]) {
    const btnBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.07, 0.24),
      pal.silverAlloy
    );
    btnBase.position.set(x, 0.075, 1.24);
    const btnCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.08, 12),
      pal.darkSilicon
    );
    btnCap.position.set(x, 0.12, 1.24);
    boardGroup.add(btnBase, btnCap);
  }

  // Dual 19-pin gold headers along left and right edges
  const pinGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.46, 8);
  const plasticBaseGeo = new THREE.BoxGeometry(0.14, 0.12, 2.72);
  for (const x of [-0.74, 0.74]) {
    const headerBlock = new THREE.Mesh(plasticBaseGeo, pal.darkSilicon);
    headerBlock.position.set(x, -0.09, 0.05);
    boardGroup.add(headerBlock);

    for (let i = 0; i < 16; i++) {
      const pin = new THREE.Mesh(pinGeo, pal.goldPin);
      pin.position.set(x, -0.14, -1.18 + i * 0.165);
      boardGroup.add(pin);
    }
  }

  // Power Red LED & Programmable Blue Status LED
  const powerLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.05, 0.06),
    pal.heroRed.clone()
  );
  powerLed.position.set(-0.42, 0.07, 0.22);
  const statusLedMat = pal.cyanGlow.clone();
  const statusLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.05, 0.06),
    statusLedMat
  );
  statusLed.position.set(0.42, 0.07, 0.22);
  boardGroup.add(powerLed, statusLed);

  return {
    root,
    cameraPosition: [2.8, 2.35, 3.2],
    cameraTarget: [0, 0, 0],
    update(elapsed, delta, _pointer, options) {
      statusLedMat.emissiveIntensity = 0.6 + Math.abs(Math.sin(elapsed * 3.5)) * 1.4;
      const targetOffset = options.exploded ? 0.35 : 0;
      shield.position.y = THREE.MathUtils.lerp(shield.position.y, 0.15 + targetOffset, 0.08);
      usbPort.position.y = THREE.MathUtils.lerp(usbPort.position.y, 0.12 + targetOffset * 0.6, 0.08);
      boardGroup.rotation.y += delta * 0.22;
    },
  };
}

export function buildIotSensorRigScene(): SceneController {
  const root = new THREE.Group();
  const pal = createMetallicPalette();

  // Modular aluminum carrier deck
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.16, 2.2),
    pal.navyArmor
  );
  deck.position.y = -0.7;
  root.add(deck);

  // Ultrasonic Dual-Transducer Sensor Module
  const ultraPcb = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.54, 0.1),
    pal.electricBlue
  );
  ultraPcb.position.set(-0.85, -0.3, 0.55);
  root.add(ultraPcb);

  for (const offset of [-0.28, 0.28]) {
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.22, 20),
      pal.silverAlloy
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(-0.85 + offset, -0.3, 0.68);
    root.add(barrel);
  }

  // PIR Fresnel dome sensor
  const pirBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.1, 0.75),
    pal.darkSilicon
  );
  pirBase.position.set(0.85, -0.57, 0.45);
  const pirDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.85,
    })
  );
  pirDome.position.set(0.85, -0.52, 0.45);
  root.add(pirBase, pirDome);

  // Mini OLED Telemetry Display
  const oledFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.75, 0.08),
    pal.darkSilicon
  );
  oledFrame.position.set(-0.25, -0.15, -0.55);
  oledFrame.rotation.x = -0.35;
  const oledScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.52),
    pal.cyanGlow
  );
  oledScreen.position.set(-0.25, -0.14, -0.5);
  oledScreen.rotation.x = -0.35;
  root.add(oledFrame, oledScreen);

  // RF Telemetry Antenna + expanding broadcast wave rings
  const antennaMast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.055, 1.35, 12),
    pal.silverAlloy
  );
  antennaMast.position.set(1.2, 0.05, -0.55);
  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), pal.heroRed);
  antennaTip.position.set(1.2, 0.76, -0.55);
  root.add(antennaMast, antennaTip);

  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.22, 32), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(1.2, 0.76, -0.55);
    ring.userData.offset = i * 0.7;
    root.add(ring);
    rings.push(ring);
  }

  return {
    root,
    cameraPosition: [3.2, 2.2, 3.8],
    cameraTarget: [0, -0.15, 0],
    update(elapsed, delta, _pointer, options) {
      rings.forEach((ring) => {
        const s = ((elapsed * 1.1 + ring.userData.offset) % 2.1);
        ring.scale.setScalar(1 + s * 2.2);
        const mat = ring.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, 0.7 - s * 0.34);
      });
      const lift = options.exploded ? 0.4 : 0;
      oledFrame.position.y = THREE.MathUtils.lerp(oledFrame.position.y, -0.15 + lift, 0.08);
      oledScreen.position.y = THREE.MathUtils.lerp(oledScreen.position.y, -0.14 + lift, 0.08);
      root.rotation.y += delta * 0.16;
    },
  };
}

export function buildRoboticsModelScene(): SceneController {
  const root = new THREE.Group();
  const pal = createMetallicPalette();
  const rover = new THREE.Group();
  root.add(rover);

  // Main aerospace rover chassis
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.36, 2.5),
    pal.navyArmor
  );
  chassis.position.y = 0.05;
  rover.add(chassis);

  const upperDeck = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.12, 2.0),
    pal.silverAlloy
  );
  upperDeck.position.y = 0.29;
  rover.add(upperDeck);

  // Glowing power core embedded in deck
  const coreUnit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.16, 24),
    pal.cyanGlow
  );
  coreUnit.position.set(0, 0.33, 0.25);
  rover.add(coreUnit);

  // 4 Rugged wheels + metallic hubs + suspension arms
  const wheelCoords = [
    [-1.18, -0.25, 0.85],
    [1.18, -0.25, 0.85],
    [-1.18, -0.25, -0.85],
    [1.18, -0.25, -0.85],
  ];
  const wheels: THREE.Mesh[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.28, 24),
      pal.darkSilicon
    );
    tire.rotation.z = Math.PI / 2;
    tire.position.set(x, y, z);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.31, 12),
      pal.silverAlloy
    );
    tire.add(hub);

    const strut = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.1, 0.12),
      pal.heroRed
    );
    strut.position.set(x > 0 ? 0.96 : -0.96, -0.1, z);

    rover.add(tire, strut);
    wheels.push(tire);
  });

  // Sensor mast + pan-tilt stereo vision & LiDAR turret
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 0.72, 12),
    pal.silverAlloy
  );
  mast.position.set(0, 0.7, -0.58);
  rover.add(mast);

  const turret = new THREE.Group();
  turret.position.set(0, 1.08, -0.58);
  const headBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.28, 0.34),
    pal.navyArmor
  );
  const eyeLeft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.12, 16),
    pal.cyanGlow
  );
  eyeLeft.rotation.x = Math.PI / 2;
  eyeLeft.position.set(-0.22, 0, 0.18);

  const eyeRight = eyeLeft.clone();
  eyeRight.position.set(0.22, 0, 0.18);

  const lidarSpinner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.16, 16),
    pal.heroRed
  );
  lidarSpinner.position.set(0, 0.22, 0);

  turret.add(headBox, eyeLeft, eyeRight, lidarSpinner);
  rover.add(turret);

  return {
    root,
    cameraPosition: [3.2, 2.0, 3.8],
    cameraTarget: [0, 0.25, 0],
    update(elapsed, delta, _pointer, options) {
      wheels.forEach((w) => {
        w.rotation.x += delta * 1.4;
      });
      turret.rotation.y = Math.sin(elapsed * 1.2) * 0.65;
      lidarSpinner.rotation.y += delta * 6.0;
      const lift = options.exploded ? 0.42 : 0;
      upperDeck.position.y = THREE.MathUtils.lerp(upperDeck.position.y, 0.29 + lift, 0.08);
      rover.rotation.y += delta * 0.15;
    },
  };
}

export function buildCircuitBoardScene(): SceneController {
  const root = new THREE.Group();
  const pal = createMetallicPalette();
  const board = new THREE.Group();
  root.add(board);

  // Multi-layer PCB substrate
  const substrate = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.12, 2.4),
    new THREE.MeshStandardMaterial({
      color: 0x071b36,
      metalness: 0.45,
      roughness: 0.42,
    })
  );
  board.add(substrate);

  // Central QFP Microcontroller IC
  const qfpBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.14, 0.85),
    pal.darkSilicon
  );
  qfpBody.position.set(0, 0.13, 0);
  board.add(qfpBody);

  // Metallic QFP leads
  const leadGeo = new THREE.BoxGeometry(0.06, 0.05, 0.18);
  for (let i = -3; i <= 3; i++) {
    const l1 = new THREE.Mesh(leadGeo, pal.silverAlloy);
    l1.position.set(i * 0.11, 0.09, 0.49);
    const l2 = new THREE.Mesh(leadGeo, pal.silverAlloy);
    l2.position.set(i * 0.11, 0.09, -0.49);
    board.add(l1, l2);
  }

  // Electrolytic capacitors & crystal oscillator
  const capPositions = [
    [-1.15, -0.65],
    [-1.15, 0.65],
    [1.15, -0.65],
  ];
  capPositions.forEach(([x, z]) => {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.34, 18),
      pal.silverAlloy
    );
    cap.position.set(x, 0.23, z);
    const topBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.162, 0.162, 0.06, 18),
      pal.navyArmor
    );
    topBand.position.set(x, 0.37, z);
    board.add(cap, topBand);
  });

  const crystal = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.1, 0.18),
    pal.silverAlloy
  );
  crystal.position.set(0.82, 0.11, 0.58);
  board.add(crystal);

  // Gold Edge Connector Fingers
  for (let i = 0; i < 10; i++) {
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.02, 0.34),
      pal.goldPin
    );
    pad.position.set(-1.3 + i * 0.18, 0.07, 1.02);
    board.add(pad);
  }

  // Glowing differential signal trace bars + animated pulse packets
  const tracePaths = [
    { start: [-1.45, -0.2], end: [-0.45, -0.2], color: pal.electricBlue },
    { start: [0.45, 0.15], end: [1.45, 0.15], color: pal.cyanGlow },
    { start: [0.0, -1.05], end: [0.0, -0.45], color: pal.heroRed },
  ];

  const packets: THREE.Mesh[] = [];
  tracePaths.forEach((trace, idx) => {
    const dx = trace.end[0] - trace.start[0];
    const dz = trace.end[1] - trace.start[1];
    const len = Math.hypot(dx, dz);
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.025, 0.055),
      trace.color
    );
    bar.position.set(
      (trace.start[0] + trace.end[0]) / 2,
      0.075,
      (trace.start[1] + trace.end[1]) / 2
    );
    bar.rotation.y = -Math.atan2(dz, dx);
    board.add(bar);

    const pkt = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 10, 10),
      idx === 2 ? pal.heroRed : pal.cyanGlow
    );
    pkt.userData = { ...trace, offset: idx * 0.3 };
    board.add(pkt);
    packets.push(pkt);
  });

  return {
    root,
    cameraPosition: [2.8, 2.5, 3.1],
    cameraTarget: [0, 0, 0],
    update(elapsed, delta, _pointer, options) {
      packets.forEach((pkt) => {
        const t = (elapsed * 1.15 + pkt.userData.offset) % 1;
        const { start, end } = pkt.userData;
        pkt.position.set(
          THREE.MathUtils.lerp(start[0], end[0], t),
          0.11,
          THREE.MathUtils.lerp(start[1], end[1], t)
        );
      });

      const lift = options.exploded ? 0.38 : 0;
      qfpBody.position.y = THREE.MathUtils.lerp(qfpBody.position.y, 0.13 + lift, 0.08);
      board.rotation.y += delta * 0.18;
    },
  };
}

export function buildLabScene(modelId: LabModelId): SceneController {
  switch (modelId) {
    case "esp32":
      return buildEsp32BoardScene();
    case "smartfarm-lab":
      return buildSmartFarmScene();
    case "iot-rig":
      return buildIotSensorRigScene();
    case "robotics":
      return buildRoboticsModelScene();
    case "pcb":
      return buildCircuitBoardScene();
  }
}
