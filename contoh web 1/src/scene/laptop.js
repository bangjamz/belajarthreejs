import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createLaptopScreenTexture, createPCBTexture } from './textures.js';

export const FINISHES = {
  midnight: {
    name: 'Midnight Titanium',
    chassis: 0x1d2330,
    metalness: 0.86,
    roughness: 0.28,
    accent: 0x38bdf8,
  },
  silver: {
    name: 'Natural Silver',
    chassis: 0xcbd5e1,
    metalness: 0.88,
    roughness: 0.22,
    accent: 0x60a5fa,
  },
  copper: {
    name: 'Copper Dusk',
    chassis: 0x6b4c3b,
    metalness: 0.85,
    roughness: 0.26,
    accent: 0xfb923c,
  },
};

export function createLaptop() {
  const root = new THREE.Group();
  root.name = 'JamzBookPro';

  const screenTex = createLaptopScreenTexture();
  const pcbTex = createPCBTexture();

  // Shared materials (updated dynamically when changing finish or x-ray)
  const chassisMat = new THREE.MeshStandardMaterial({
    color: FINISHES.midnight.chassis,
    metalness: FINISHES.midnight.metalness,
    roughness: FINISHES.midnight.roughness,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0b0e14,
    metalness: 0.4,
    roughness: 0.55,
  });

  const keycapMat = new THREE.MeshStandardMaterial({
    color: 0x11151f,
    metalness: 0.15,
    roughness: 0.65,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xd97745,
    metalness: 0.92,
    roughness: 0.22,
  });

  const pcbMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    roughness: 0.45,
    metalness: 0.35,
  });

  const chipGlowMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.85,
    metalness: 0.8,
    roughness: 0.2,
  });

  const batteryMat = new THREE.MeshStandardMaterial({
    color: 0x181c24,
    metalness: 0.25,
    roughness: 0.5,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d16,
    roughness: 0.08,
    metalness: 0.1,
    transmission: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const W = 3.2; // width
  const D = 2.15; // depth

  // =========================================================================
  // 1. BOTTOM UNIBODY CHASSIS + BATTERY PACK (Explodes downward)
  // =========================================================================
  const batteryChassis = new THREE.Group();
  batteryChassis.name = 'batteryChassis';

  const bottomPlate = new THREE.Mesh(
    new RoundedBoxGeometry(W, 0.09, D, 4, 0.03),
    chassisMat
  );
  bottomPlate.position.y = -0.06;
  bottomPlate.castShadow = true;
  bottomPlate.receiveShadow = true;
  batteryChassis.add(bottomPlate);

  // Rubber feet
  const footGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16);
  [
    [-W / 2 + 0.25, -0.11, -D / 2 + 0.25],
    [W / 2 - 0.25, -0.11, -D / 2 + 0.25],
    [-W / 2 + 0.25, -0.11, D / 2 - 0.25],
    [W / 2 - 0.25, -0.11, D / 2 - 0.25],
  ].forEach(([x, y, z]) => {
    const foot = new THREE.Mesh(footGeo, darkTrimMat);
    foot.position.set(x, y, z);
    batteryChassis.add(foot);
  });

  // 6-cell Lithium-Polymer Battery Pack (front half)
  const cellPositions = [
    [-0.95, 0.015, 0.45, 0.78, 0.72],
    [0.0, 0.015, 0.48, 0.96, 0.66],
    [0.95, 0.015, 0.45, 0.78, 0.72],
  ];
  cellPositions.forEach(([x, y, z, cw, cd]) => {
    const cell = new THREE.Mesh(
      new RoundedBoxGeometry(cw, 0.055, cd, 2, 0.012),
      batteryMat
    );
    cell.position.set(x, y, z);
    batteryChassis.add(cell);
  });

  root.add(batteryChassis);

  // =========================================================================
  // 2. LOGIC BOARD + M4 NEURAL SILICON (Mid-lower layer)
  // =========================================================================
  const logicBoard = new THREE.Group();
  logicBoard.name = 'logicBoard';

  const pcbMesh = new THREE.Mesh(
    new RoundedBoxGeometry(W - 0.34, 0.032, 0.88, 2, 0.008),
    pcbMat
  );
  pcbMesh.position.set(0, 0.02, -0.45);
  logicBoard.add(pcbMesh);

  // M4 Neural Silicon SoC Package
  const socSubstrate = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.025, 0.46, 2, 0.006),
    darkTrimMat
  );
  socSubstrate.position.set(0, 0.048, -0.45);
  logicBoard.add(socSubstrate);

  const socDie = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.028, 0.32, 2, 0.005),
    chipGlowMat
  );
  socDie.position.set(0, 0.062, -0.45);
  logicBoard.add(socDie);

  // Unified Memory Chips flanking SoC
  [-0.36, 0.36].forEach((x) => {
    const ram = new THREE.Mesh(
      new RoundedBoxGeometry(0.16, 0.022, 0.34, 2, 0.004),
      darkTrimMat
    );
    ram.position.set(x, 0.048, -0.45);
    logicBoard.add(ram);
  });

  // Gold EMI Shielding & NVMe SSD Modules
  [-0.95, 0.95].forEach((x) => {
    const emi = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.024, 0.34, 2, 0.005),
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.85,
        roughness: 0.25,
      })
    );
    emi.position.set(x, 0.046, -0.45);
    logicBoard.add(emi);
  });

  root.add(logicBoard);

  // =========================================================================
  // 3. THERMAL VAPOR CHAMBER + DUAL SPINNING FANS (Mid-upper layer)
  // =========================================================================
  const thermalSystem = new THREE.Group();
  thermalSystem.name = 'thermalSystem';

  // Central copper cold plate
  const coldPlate = new THREE.Mesh(
    new RoundedBoxGeometry(0.54, 0.025, 0.44, 2, 0.006),
    copperMat
  );
  coldPlate.position.set(0, 0.065, -0.45);
  thermalSystem.add(coldPlate);

  // Twin copper heatpipes extending to left & right fans
  const heatpipe = new THREE.Mesh(
    new RoundedBoxGeometry(2.1, 0.022, 0.14, 2, 0.008),
    copperMat
  );
  heatpipe.position.set(0, 0.068, -0.58);
  thermalSystem.add(heatpipe);

  const fans = [];
  [-1.08, 1.08].forEach((x) => {
    const fanHousing = new THREE.Group();
    fanHousing.position.set(x, 0.06, -0.55);

    const shroud = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.045, 28, 1, true),
      darkTrimMat
    );
    fanHousing.add(shroud);

    const rotor = new THREE.Group();
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16),
      copperMat
    );
    rotor.add(hub);

    const bladeGeo = new THREE.BoxGeometry(0.21, 0.018, 0.032);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.6,
      roughness: 0.35,
    });
    for (let b = 0; b < 11; b++) {
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      const angle = (b / 11) * Math.PI * 2;
      blade.position.set(Math.cos(angle) * 0.15, 0, Math.sin(angle) * 0.15);
      blade.rotation.y = -angle;
      blade.rotation.x = 0.35;
      rotor.add(blade);
    }
    fanHousing.add(rotor);
    fans.push(rotor);
    thermalSystem.add(fanHousing);
  });

  root.add(thermalSystem);

  // =========================================================================
  // 4. KEYBOARD DECK + TRACKPAD + SPEAKER GRILLES (Upper base layer)
  // =========================================================================
  const keyboardDeck = new THREE.Group();
  keyboardDeck.name = 'keyboardDeck';

  const topCase = new THREE.Mesh(
    new RoundedBoxGeometry(W, 0.045, D, 4, 0.015),
    chassisMat
  );
  topCase.position.y = 0.07;
  topCase.castShadow = true;
  topCase.receiveShadow = true;
  keyboardDeck.add(topCase);

  // Recessed keyboard well
  const keyWell = new THREE.Mesh(
    new RoundedBoxGeometry(2.38, 0.014, 0.96, 2, 0.005),
    darkTrimMat
  );
  keyWell.position.set(0, 0.092, -0.25);
  keyboardDeck.add(keyWell);

  // Individual sculpted keycaps (5 rows x 13 columns)
  const keyGeo = new RoundedBoxGeometry(0.148, 0.018, 0.145, 2, 0.004);
  for (let row = 0; row < 5; row++) {
    const cols = row === 4 ? 9 : 13;
    for (let col = 0; col < cols; col++) {
      let kw = 0.148;
      let kx = -1.04 + col * 0.173;
      if (row === 4 && col === 4) {
        // Spacebar
        const spacebar = new THREE.Mesh(
          new RoundedBoxGeometry(0.84, 0.018, 0.145, 2, 0.004),
          keycapMat
        );
        spacebar.position.set(0, 0.104, -0.62 + row * 0.18);
        keyboardDeck.add(spacebar);
        continue;
      }
      if (row === 4) {
        kx = col < 4 ? -1.04 + col * 0.175 : 0.35 + (col - 4) * 0.175;
      }
      const key = new THREE.Mesh(keyGeo, keycapMat);
      key.position.set(kx, 0.104, -0.62 + row * 0.18);
      keyboardDeck.add(key);
    }
  }

  // Large Glass Force-Touch Trackpad
  const trackpad = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 0.01, 0.68, 2, 0.006),
    glassMat
  );
  trackpad.position.set(0, 0.094, 0.62);
  keyboardDeck.add(trackpad);

  // Left & Right acoustic speaker grilles
  [-1.38, 1.38].forEach((x) => {
    const grille = new THREE.Mesh(
      new RoundedBoxGeometry(0.24, 0.008, 0.92, 2, 0.003),
      darkTrimMat
    );
    grille.position.set(x, 0.094, -0.25);
    keyboardDeck.add(grille);
  });

  root.add(keyboardDeck);

  // =========================================================================
  // 5. DISPLAY ASSEMBLY (Hinged at back edge: Display Panel + Outer Lid)
  // =========================================================================
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.09, -D / 2 + 0.04);
  root.add(lidPivot);

  // Display Panel (Mini-LED Screen + Glass Bezel)
  const displayPanel = new THREE.Group();
  displayPanel.name = 'displayPanel';

  const bezel = new THREE.Mesh(
    new RoundedBoxGeometry(W - 0.04, D - 0.06, 0.025, 3, 0.01),
    glassMat
  );
  bezel.position.set(0, (D - 0.06) / 2, 0.018);
  displayPanel.add(bezel);

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.18, D - 0.22),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screenMesh.position.set(0, (D - 0.06) / 2 + 0.01, 0.032);
  displayPanel.add(screenMesh);

  lidPivot.add(displayPanel);

  // CNC Aluminum Outer Lid Shell + Glowing Aether Emblem
  const lidOuter = new THREE.Group();
  lidOuter.name = 'lidOuter';

  const lidBack = new THREE.Mesh(
    new RoundedBoxGeometry(W, D - 0.02, 0.032, 4, 0.012),
    chassisMat
  );
  lidBack.position.set(0, (D - 0.02) / 2, -0.012);
  lidBack.castShadow = true;
  lidOuter.add(lidBack);

  // Glowing minimalist diamond emblem on lid back
  const emblem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14, 0),
    chipGlowMat
  );
  emblem.scale.set(1, 1, 0.12);
  emblem.position.set(0, (D - 0.02) / 2, -0.03);
  lidOuter.add(emblem);

  lidPivot.add(lidOuter);

  // Default open angle (~108 degrees)
  lidPivot.rotation.x = -0.32;

  // =========================================================================
  // HOTSPOT ANCHORS (For 3D -> 2D Callout Pins + Magnifier Inspector)
  // =========================================================================
  const createAnchor = (parent, x, y, z, meta) => {
    const anchor = new THREE.Object3D();
    anchor.position.set(x, y, z);
    parent.add(anchor);
    return {
      anchor,
      layerName: parent.name,
      device: 'laptop',
      deviceName: 'JamzBook Pro',
      ...meta,
    };
  };

  const hotspots = [
    createAnchor(displayPanel, 0.25, 1.1, 0.06, {
      id: 'l-display',
      title: 'Liquid Mini-LED XDR',
      spec: '16.2" • 120Hz • 1600 nits',
      category: 'DISPLAY ARCHITECTURE',
      description:
        'Panel Mini-LED 10.000 zona peredupan lokal menghadirkan kontras 1.000.000:1 dengan cakupan warna DCI-P3 100%. Lapisan anti-reflektif nano-texture menjaga visibilitas tetap tajam bahkan di bawah pencahayaan studio terang.',
      metrics: [
        { label: 'Refresh Rate', value: '120 Hz Pro' },
        { label: 'Peak HDR', value: '1600 nits' },
        { label: 'Resolusi', value: '3456 × 2234' },
      ],
      zoomOffset: [0.35, 0.35, 2.55],
    }),
    createAnchor(keyboardDeck, -0.45, 0.14, 0.35, {
      id: 'l-kbd',
      title: 'CNC Top Case & Force Pad',
      spec: 'Machined 6000-series aluminum',
      category: 'UNIBODY ERGONOMICS',
      description:
        'Rangka atas diukir presisi CNC dari satu blok aluminium daur ulang seri-6000. Dilengkapi keyboard mekanis low-profile dengan backlight per-tombol serta trackpad kaca haptic bersensor tekanan mikro.',
      metrics: [
        { label: 'Key Travel', value: '1.2 mm' },
        { label: 'Trackpad', value: 'Force Glass' },
        { label: 'Audio', value: '6-Speaker' },
      ],
      zoomOffset: [-0.9, 1.35, 2.35],
    }),
    createAnchor(thermalSystem, 1.05, 0.08, -0.55, {
      id: 'l-thermal',
      title: 'Dual Vapor-Chamber Fans',
      spec: 'Copper cold-plate • 22 dBA',
      category: 'THERMAL ENGINEERING',
      description:
        'Sistem pendingin ruang uap tembaga terhubung langsung ke dua kipas blower radial berbilah asimetris. Mampu membuang panas hingga 95W TDP secara konsisten dengan tingkat kebisingan nyaris tak terdengar.',
      metrics: [
        { label: 'Material', value: 'Pure Copper' },
        { label: 'Kebisingan', value: '22 dBA Max' },
        { label: 'Sustained TDP', value: '95 Watt' },
      ],
      zoomOffset: [0.95, 1.15, 2.15],
    }),
    createAnchor(logicBoard, 0.0, 0.062, -0.45, {
      id: 'l-soc',
      title: 'M4 Neural Silicon',
      spec: '3nm • 42 TOPS • 64GB Unified',
      category: 'CORE COMPUTE SILICON',
      description:
        'Chipset fabrikasi 3nm generasi terbaru yang menyatukan 16-core CPU, 32-core GPU hardware ray-tracing, dan Neural Engine 42 TOPS dalam satu paket silikon ultra-efisien dengan bandwidth memori 400 GB/s.',
      metrics: [
        { label: 'Fabrikasi', value: '3 nm FinFET' },
        { label: 'AI Compute', value: '42 TOPS' },
        { label: 'Memori', value: '64 GB Unified' },
      ],
      zoomOffset: [0.35, 0.9, 1.85],
    }),
    createAnchor(batteryChassis, -0.55, 0.04, 0.48, {
      id: 'l-batt',
      title: '100Wh Multi-Cell Pack',
      spec: 'Up to 24h continuous playback',
      category: 'POWER ARCHITECTURE',
      description:
        'Susunan 6 sel baterai lithium-polimer densitas tinggi mengisi penuh ruang unibody bagian depan. Mendukung pengisian cepat 140W USB-C PD yang mengisi 50% daya hanya dalam 28 menit.',
      metrics: [
        { label: 'Kapasitas', value: '100 Wh' },
        { label: 'Daya Tahan', value: '24 Jam' },
        { label: 'Fast Charge', value: '140W PD 3.1' },
      ],
      zoomOffset: [-0.85, 0.95, 2.45],
    }),
  ];

  // =========================================================================
  // PER-LAYER MATERIAL ISOLATION (Ghost non-focused layers in Magnifier Mode)
  // =========================================================================
  const layers = {
    lidOuter,
    displayPanel,
    keyboardDeck,
    thermalSystem,
    logicBoard,
    batteryChassis,
  };

  const chassisMats = [];
  const glowMats = [];

  Object.entries(layers).forEach(([layerName, group]) => {
    group.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const isChassis = obj.material === chassisMat;
      const isGlow = obj.material === chipGlowMat;
      // Clone material per mesh so each layer can fade independently
      obj.material = obj.material.clone();
      obj.userData.layerName = layerName;
      obj.userData.baseOpacity = obj.material.opacity;
      obj.userData.baseTransparent = obj.material.transparent;
      obj.userData.baseDepthWrite = obj.material.depthWrite;
      if (isChassis) chassisMats.push(obj.material);
      if (isGlow) glowMats.push(obj.material);
    });
  });

  const setFocusLayer = (activeLayerName) => {
    root.traverse((obj) => {
      if (!obj.isMesh || !obj.material || !obj.userData.layerName) return;
      const mat = obj.material;
      if (!activeLayerName || obj.userData.layerName === activeLayerName) {
        mat.opacity = obj.userData.baseOpacity;
        mat.transparent = obj.userData.baseTransparent;
        mat.depthWrite = obj.userData.baseDepthWrite;
      } else {
        mat.transparent = true;
        mat.opacity = 0.1;
        mat.depthWrite = false;
      }
      mat.needsUpdate = true;
    });
  };

  // =========================================================================
  // UPDATE & CONTROL API
  // =========================================================================
  const setExplode = (t) => {
    const e = THREE.MathUtils.clamp(t, 0, 1);
    // Smooth cubic ease-out for crisp mechanical feel
    const ease = 1 - Math.pow(1 - e, 3);

    // Open lid slightly wider as it explodes
    lidPivot.rotation.x = THREE.MathUtils.lerp(-0.32, -0.44, ease);

    // Explode display layers apart along local Z
    displayPanel.position.z = ease * 0.42;
    lidOuter.position.z = -ease * 0.42;

    // Explode base stack vertically along Y
    keyboardDeck.position.y = ease * 0.92;
    thermalSystem.position.y = ease * 0.42;
    logicBoard.position.y = -ease * 0.16;
    batteryChassis.position.y = -ease * 0.96;
  };

  const setFinish = (finishKey) => {
    const f = FINISHES[finishKey] || FINISHES.midnight;
    chassisMats.forEach((m) => {
      m.color.setHex(f.chassis);
      m.metalness = f.metalness;
      m.roughness = f.roughness;
    });
    glowMats.forEach((m) => {
      m.emissive.setHex(f.accent);
    });
  };

  const setWireframe = (enabled) => {
    root.traverse((obj) => {
      if (obj.isMesh && obj.material && obj !== screenMesh) {
        obj.material.wireframe = enabled;
      }
    });
  };

  const animate = (dt) => {
    fans.forEach((fan, idx) => {
      fan.rotation.y += dt * (idx === 0 ? 7.5 : -7.5);
    });
  };

  return {
    root,
    hotspots,
    setExplode,
    setFinish,
    setWireframe,
    setFocusLayer,
    animate,
  };
}
