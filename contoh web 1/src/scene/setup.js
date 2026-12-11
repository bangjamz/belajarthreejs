import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function createSceneSetup(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x06080f, 0.032);

  // Studio PBR reflections via RoomEnvironment
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  scene.environmentIntensity = 0.85;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(
    36,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 2.2, 8.8);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.enableRotate = true;
  controls.enableZoom = false; // Enabled in Zoom 3D mode so page scroll stays smooth
  controls.minDistance = 1.6;
  controls.maxDistance = 15;
  controls.maxPolarAngle = Math.PI * 0.82;
  controls.enabled = true; // Always allow 360° drag rotation on every section!

  // Studio Three-Point + Accent Rim Lighting
  const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.25);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
  keyLight.position.set(6, 9, 7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 25;
  keyLight.shadow.camera.left = -7;
  keyLight.shadow.camera.right = 7;
  keyLight.shadow.camera.top = 7;
  keyLight.shadow.camera.bottom = -7;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const coolRim = new THREE.SpotLight(0x38bdf8, 18, 24, Math.PI * 0.35, 0.7, 1.4);
  coolRim.position.set(-7, 5, -5);
  scene.add(coolRim);

  const warmRim = new THREE.SpotLight(0xf97316, 12, 22, Math.PI * 0.35, 0.8, 1.5);
  warmRim.position.set(7, 3, -6);
  scene.add(warmRim);

  const underBounce = new THREE.PointLight(0x6366f1, 4.5, 14);
  underBounce.position.set(0, -3.2, 2);
  scene.add(underBounce);

  // Subtle floating studio dust particles
  const particleCount = 160;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 1;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x93c5fd,
    size: 0.032,
    transparent: true,
    opacity: 0.38,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Subtle architectural grid / shadow catcher disc
  const floorGeo = new THREE.CircleGeometry(10, 64);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x070a12,
    roughness: 0.82,
    metalness: 0.25,
    transparent: true,
    opacity: 0.55,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.35;
  floor.receiveShadow = true;
  scene.add(floor);

  const handleResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', handleResize);

  return {
    renderer,
    scene,
    camera,
    controls,
    particles,
    floor,
    dispose: () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    },
  };
}
