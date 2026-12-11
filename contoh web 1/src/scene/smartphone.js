import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createPhoneScreenTexture, createPCBTexture } from './textures.js';
import { FINISHES } from './laptop.js';

export function createSmartphone() {
  const root = new THREE.Group();
  root.name = 'JamzPhoneX';

  const screenTex = createPhoneScreenTexture();
  const pcbTex = createPCBTexture();

  const frameMat = new THREE.MeshStandardMaterial({
    color: FINISHES.midnight.chassis,
    metalness: 0.9,
    roughness: 0.24,
  });

  const backGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x161c28,
    metalness: 0.2,
    roughness: 0.35,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
  });

  const frontGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1120,
    metalness: 0.1,
    roughness: 0.05,
    transparent: true,
    opacity: 0.34,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xd97745,
    metalness: 0.94,
    roughness: 0.2,
  });

  const pcbMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    roughness: 0.45,
    metalness: 0.35,
  });

  const chipGlowMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.9,
    metalness: 0.82,
    roughness: 0.18,
  });

  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0f131b,
    metalness: 0.45,
    roughness: 0.48,
  });

  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a192f,
    metalness: 0.2,
    roughness: 0.04,
    clearcoat: 1.0,
    reflectivity: 1.0,
  });

  const W = 1.18;
  const H = 2.42;

  // =========================================================================
  // 1. CERAMIC SHIELD FRONT GLASS (Explodes +Z)
  // =========================================================================
  const frontGlass = new THREE.Group();
  frontGlass.name = 'frontGlass';

  const glassPane = new THREE.Mesh(
    new RoundedBoxGeometry(W - 0.04, H - 0.04, 0.018, 4, 0.04),
    frontGlassMat
  );
  glassPane.position.z = 0.08;
  frontGlass.add(glassPane);

  // Dynamic Island sensor bar
  const island = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.075, 0.022, 3, 0.032),
    darkMat
  );
  island.position.set(0, H / 2 - 0.18, 0.082);
  frontGlass.add(island);

  root.add(frontGlass);

  // =========================================================================
  // 2. EDGE-TO-EDGE OLED DISPLAY PANEL
  // =========================================================================
  const oledDisplay = new THREE.Group();
  oledDisplay.name = 'oledDisplay';

  const oledBacking = new THREE.Mesh(
    new RoundedBoxGeometry(W - 0.08, H - 0.08, 0.022, 4, 0.035),
    darkMat
  );
  oledBacking.position.z = 0.052;
  oledDisplay.add(oledBacking);

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.11, H - 0.11),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screenMesh.position.z = 0.065;
  oledDisplay.add(screenMesh);

  root.add(oledDisplay);

  // =========================================================================
  // 3. GRADE-5 TITANIUM MID-FRAME
  // =========================================================================
  const titaniumFrame = new THREE.Group();
  titaniumFrame.name = 'titaniumFrame';

  // Build hollow-feeling titanium perimeter rails
  const railThickness = 0.065;
  const railDepth = 0.12;

  const leftRail = new THREE.Mesh(
    new RoundedBoxGeometry(railThickness, H, railDepth, 3, 0.02),
    frameMat
  );
  leftRail.position.set(-W / 2 + railThickness / 2, 0, 0);
  leftRail.castShadow = true;
  titaniumFrame.add(leftRail);

  const rightRail = new THREE.Mesh(
    new RoundedBoxGeometry(railThickness, H, railDepth, 3, 0.02),
    frameMat
  );
  rightRail.position.set(W / 2 - railThickness / 2, 0, 0);
  rightRail.castShadow = true;
  titaniumFrame.add(rightRail);

  const topRail = new THREE.Mesh(
    new RoundedBoxGeometry(W, railThickness, railDepth, 3, 0.02),
    frameMat
  );
  topRail.position.set(0, H / 2 - railThickness / 2, 0);
  titaniumFrame.add(topRail);

  const bottomRail = new THREE.Mesh(
    new RoundedBoxGeometry(W, railThickness, railDepth, 3, 0.02),
    frameMat
  );
  bottomRail.position.set(0, -H / 2 + railThickness / 2, 0);
  titaniumFrame.add(bottomRail);

  // Side machined buttons (Power + Volume + Action)
  const powerBtn = new THREE.Mesh(
    new RoundedBoxGeometry(0.028, 0.28, 0.04, 2, 0.008),
    frameMat
  );
  powerBtn.position.set(W / 2 + 0.012, 0.26, 0);
  titaniumFrame.add(powerBtn);

  [0.42, 0.14, -0.08].forEach((y, idx) => {
    const btn = new THREE.Mesh(
      new RoundedBoxGeometry(0.028, idx === 0 ? 0.12 : 0.18, 0.04, 2, 0.008),
      frameMat
    );
    btn.position.set(-W / 2 - 0.012, y, 0);
    titaniumFrame.add(btn);
  });

  root.add(titaniumFrame);

  // =========================================================================
  // 4. TRIPLE PRO CAMERA MODULE (Upper-left optical stack)
  // =========================================================================
  const cameraModule = new THREE.Group();
  cameraModule.name = 'cameraModule';

  const camHousing = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.56, 0.065, 3, 0.025),
    darkMat
  );
  camHousing.position.set(-0.22, 0.76, -0.02);
  cameraModule.add(camHousing);

  const lensCoords = [
    [-0.34, 0.89],
    [-0.34, 0.63],
    [-0.1, 0.76],
  ];
  lensCoords.forEach(([lx, ly]) => {
    // Titanium outer ring
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.08, 28),
      frameMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(lx, ly, -0.055);
    cameraModule.add(ring);

    // Copper inner optical accent ring
    const accent = new THREE.Mesh(
      new THREE.TorusGeometry(0.082, 0.009, 12, 24),
      copperMat
    );
    accent.position.set(lx, ly, -0.095);
    cameraModule.add(accent);

    // Sapphire glass element
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.078, 0.078, 0.02, 24),
      lensGlassMat
    );
    glass.rotation.x = Math.PI / 2;
    glass.position.set(lx, ly, -0.09);
    cameraModule.add(glass);
  });

  // LiDAR scanner & Flash
  const lidar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16),
    darkMat
  );
  lidar.rotation.x = Math.PI / 2;
  lidar.position.set(-0.1, 0.59, -0.05);
  cameraModule.add(lidar);

  const flash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 0.04, 16),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfef08a,
      emissiveIntensity: 0.45,
    })
  );
  flash.rotation.x = Math.PI / 2;
  flash.position.set(-0.1, 0.93, -0.05);
  cameraModule.add(flash);

  root.add(cameraModule);

  // =========================================================================
  // 5. STACKED LOGIC BOARD + A18 NEURAL CORE
  // =========================================================================
  const logicBoard = new THREE.Group();
  logicBoard.name = 'logicBoard';

  const pcb = new THREE.Mesh(
    new RoundedBoxGeometry(0.36, 1.38, 0.028, 2, 0.01),
    pcbMat
  );
  pcb.position.set(0.32, 0.14, 0.0);
  logicBoard.add(pcb);

  const a18Chip = new THREE.Mesh(
    new RoundedBoxGeometry(0.24, 0.28, 0.036, 2, 0.008),
    chipGlowMat
  );
  a18Chip.position.set(0.32, 0.25, -0.012);
  logicBoard.add(a18Chip);

  // Taptic Engine at bottom
  const taptic = new THREE.Mesh(
    new RoundedBoxGeometry(0.76, 0.24, 0.036, 2, 0.01),
    darkMat
  );
  taptic.position.set(0, -0.94, 0.0);
  logicBoard.add(taptic);

  root.add(logicBoard);

  // =========================================================================
  // 6. HIGH-DENSITY BATTERY + COPPER MAGSAFE COIL
  // =========================================================================
  const batteryMagSafe = new THREE.Group();
  batteryMagSafe.name = 'batteryMagSafe';

  const battMain = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 1.18, 0.042, 2, 0.012),
    darkMat
  );
  battMain.position.set(-0.2, -0.18, -0.01);
  batteryMagSafe.add(battMain);

  // Precision Copper MagSafe Wireless Charging Ring
  const coilRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.032, 16, 48),
    copperMat
  );
  coilRing.position.set(0, -0.08, -0.042);
  batteryMagSafe.add(coilRing);

  const alignBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.055, 0.18, 0.025, 2, 0.008),
    copperMat
  );
  alignBar.position.set(0, -0.56, -0.042);
  batteryMagSafe.add(alignBar);

  root.add(batteryMagSafe);

  // =========================================================================
  // 7. FROSTED CERAMIC BACK GLASS
  // =========================================================================
  const backGlass = new THREE.Group();
  backGlass.name = 'backGlass';

  const backPane = new THREE.Mesh(
    new RoundedBoxGeometry(W - 0.04, H - 0.04, 0.022, 4, 0.04),
    backGlassMat
  );
  backPane.position.z = -0.075;
  backPane.castShadow = true;
  backGlass.add(backPane);

  // Raised camera plateau glass
  const plateau = new THREE.Mesh(
    new RoundedBoxGeometry(0.6, 0.6, 0.026, 3, 0.03),
    backGlassMat
  );
  plateau.position.set(-0.22, 0.76, -0.09);
  backGlass.add(plateau);

  // Minimalist glowing diamond emblem
  const emblem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.085, 0),
    chipGlowMat
  );
  emblem.scale.set(1, 1, 0.15);
  emblem.position.set(0, -0.08, -0.09);
  backGlass.add(emblem);

  root.add(backGlass);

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
      device: 'phone',
      deviceName: 'JamzPhone X',
      ...meta,
    };
  };

  const hotspots = [
    createAnchor(oledDisplay, 0.35, 0.65, 0.08, {
      id: 'p-oled',
      title: 'ProMotion LTPO OLED',
      spec: '6.7" • 1–120Hz • 2600 nits',
      category: 'DISPLAY PANEL',
      description:
        'Layar OLED LTPO generasi keempat dengan bezel ultra-tipis 1.15mm. Mampu menurunkan refresh rate hingga 1Hz untuk Always-On Display hemat daya dan melonjak ke 120Hz saat animasi atau gaming.',
      metrics: [
        { label: 'Kecerahan', value: '2600 nits' },
        { label: 'Adaptive Hz', value: '1–120 Hz' },
        { label: 'Proteksi', value: 'Ceramic Shield' },
      ],
      zoomOffset: [-1.1, 0.45, 2.25],
    }),
    createAnchor(titaniumFrame, -0.58, 0.25, 0.0, {
      id: 'p-frame',
      title: 'Grade-5 Titanium Frame',
      spec: 'Aerospace brushed enclosure',
      category: 'CHASSIS ARCHITECTURE',
      description:
        'Rangka samping ditempa dari paduan Titanium Grade-5 bertekstur brushed satin, memberikan rasio kekuatan terhadap bobot tertinggi. Dilengkapi tombol Action kustom dan port USB-C 10Gbps.',
      metrics: [
        { label: 'Material', value: 'Ti-6Al-4V' },
        { label: 'Ketebalan', value: '7.8 mm' },
        { label: 'Ketahanan', value: 'IP68 6m' },
      ],
      zoomOffset: [-1.55, 0.35, 1.95],
    }),
    createAnchor(cameraModule, -0.25, 0.78, -0.08, {
      id: 'p-cam',
      title: 'Triple 48MP Optical Array',
      spec: '5x Tetraprism • LiDAR Scanner',
      category: 'OPTICAL SYSTEM',
      description:
        'Tiga lensa safir 48MP dengan sensor quad-pixel berlapis tembaga dan stabilisasi sensor-shift 3D. Lensa telefoto tetraprism 5x optical zoom dipadukan dengan pemindai LiDAR untuk fokus instan di kondisi minim cahaya.',
      metrics: [
        { label: 'Sensor Utama', value: '48 MP f/1.6' },
        { label: 'Optical Zoom', value: '5× Tetraprism' },
        { label: 'Video', value: '4K 120fps Log' },
      ],
      zoomOffset: [-1.35, 0.55, 2.05],
    }),
    createAnchor(logicBoard, 0.32, 0.25, 0.0, {
      id: 'p-soc',
      title: 'A18 Neural Core',
      spec: '3nm • Hardware Ray Tracing',
      category: 'MOBILE SILICON',
      description:
        'Motherboard bertumpuk dua lapis (dual-stacked PCB) menampung chip A18 Neural Core 3nm dengan akselerasi ray-tracing perangkat keras dan modem 5G mmWave terintegrasi untuk performa setara konsol di genggaman.',
      metrics: [
        { label: 'Arsitektur', value: '3 nm Pro' },
        { label: 'GPU', value: 'HW Ray-Trace' },
        { label: 'Konektivitas', value: 'Wi-Fi 7 + 5G' },
      ],
      zoomOffset: [1.35, 0.35, 2.05],
    }),
    createAnchor(batteryMagSafe, 0.05, -0.15, -0.05, {
      id: 'p-coil',
      title: 'Copper MagSafe Coil',
      spec: '25W Qi2 • 5000mAh L-Cell',
      category: 'WIRELESS & BATTERY',
      description:
        'Kumparan induksi tembaga murni dengan cincin magnet neodymium presisi mendukung pengisian nirkabel Qi2 hingga 25W. Berpadu dengan baterai L-cell 5000mAh berdensitas silikon-karbon untuk pemakaian seharian penuh.',
      metrics: [
        { label: 'Wireless', value: '25W Qi2' },
        { label: 'Kapasitas', value: '5000 mAh' },
        { label: 'Siklus', value: '1000+ Cycle' },
      ],
      zoomOffset: [1.25, 0.25, 2.15],
    }),
  ];

  // =========================================================================
  // PER-LAYER MATERIAL ISOLATION (Ghost non-focused layers in Magnifier Mode)
  // =========================================================================
  const layers = {
    frontGlass,
    oledDisplay,
    titaniumFrame,
    cameraModule,
    logicBoard,
    batteryMagSafe,
    backGlass,
  };

  const frameMats = [];
  const backMats = [];
  const glowMats = [];

  Object.entries(layers).forEach(([layerName, group]) => {
    group.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const isFrame = obj.material === frameMat;
      const isBack = obj.material === backGlassMat;
      const isGlow = obj.material === chipGlowMat;
      obj.material = obj.material.clone();
      obj.userData.layerName = layerName;
      obj.userData.baseOpacity = obj.material.opacity;
      obj.userData.baseTransparent = obj.material.transparent;
      obj.userData.baseDepthWrite = obj.material.depthWrite;
      if (isFrame) frameMats.push(obj.material);
      if (isBack) backMats.push(obj.material);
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
        mat.opacity = 0.09;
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
    const ease = 1 - Math.pow(1 - e, 3);

    frontGlass.position.z = ease * 1.45;
    oledDisplay.position.z = ease * 0.96;
    titaniumFrame.position.z = ease * 0.42;
    cameraModule.position.z = -ease * 0.32;
    cameraModule.position.y = ease * 0.18;
    logicBoard.position.z = -ease * 0.22;
    batteryMagSafe.position.z = -ease * 0.85;
    backGlass.position.z = -ease * 1.42;
  };

  const setFinish = (finishKey) => {
    const f = FINISHES[finishKey] || FINISHES.midnight;
    frameMats.forEach((m) => m.color.setHex(f.chassis));
    backMats.forEach((m) => m.color.setHex(f.chassis).multiplyScalar(0.85));
    glowMats.forEach((m) => m.emissive.setHex(f.accent));
  };

  const setWireframe = (enabled) => {
    root.traverse((obj) => {
      if (obj.isMesh && obj.material && obj !== screenMesh) {
        obj.material.wireframe = enabled;
      }
    });
  };

  return {
    root,
    hotspots,
    setExplode,
    setFinish,
    setWireframe,
    setFocusLayer,
  };
}
