/**
 * Warung Jus BangJamz - Nano Flow 3D Scroll Storytelling Engine (Three.js)
 * Renders 5 chained Google Flow fluid-physics WebP sequences (600 frames) on a
 * PerspectiveCamera 3D plane with chroma-targeted vibrant studio wall tinting,
 * 3D floating dew/light particles, pointer parallax, GPU sliding-window texture
 * disposal, reversible scroll scrubbing, and interactive 7-card white Menu.
 */

import * as THREE from 'three';

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
const smoothstep = (e0, e1, x) => {
  const t = invLerp(e0, e1, x);
  return t * t * (3 - 2 * t);
};

const URL_PARAMS = new URLSearchParams(window.location.search);
const IS_SCREENSHOT = URL_PARAMS.get('screenshot') === '1';
const FORCED_P = URL_PARAMS.has('p') ? clamp(Number(URL_PARAMS.get('p')) || 0, 0, 1) : null;
const REDUCED_MOTION =
  URL_PARAMS.get('reducedMotion') === '1' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const IS_COARSE_POINTER = window.matchMedia('(pointer: coarse)').matches;

const ASPECT_16_9 = 16 / 9;

// 5 chained Google Flow WebP sequences (each 120 frames at 24fps; skip 1 duplicate seam frame on clips 2..5)
const FLOW_CLIPS = [
  { name: '01-split', count: 120, startFrame: 1 },
  { name: '02-to-glass', count: 120, startFrame: 2 },
  { name: '03-pour-milk', count: 120, startFrame: 2 },
  { name: '04-fruit-splash', count: 120, startFrame: 2 },
  { name: '05-to-finale', count: 120, startFrame: 2 },
];

const FRAME_URLS = [];
for (const clip of FLOW_CLIPS) {
  for (let f = clip.startFrame; f <= clip.count; f++) {
    const pad = String(f).padStart(4, '0');
    FRAME_URLS.push(`./assets/sequences/${clip.name}/frame_${pad}.webp`);
  }
}
const TOTAL_FRAMES = FRAME_URLS.length; // 596 unique seamless frames
// Upgrade exact Hero start and Finale/Close-Up end frames to crisp 1920x1080 studio PNGs
FRAME_URLS[0] = './assets/keyframes-v2/01-hero-start.png';
FRAME_URLS[TOTAL_FRAMES - 1] = './assets/keyframes-v2/06-finale-end.png';

// DOM References
const loaderEl = document.getElementById('stage-loader');
const loaderStatusEl = document.getElementById('loader-status');
const cornerHeaderEl = document.getElementById('corner-header');
const heroSandwichEl = document.getElementById('hero-sandwich');
const bgCanvas = document.getElementById('stage-bg-canvas');
const fgCanvas = document.getElementById('stage-front-canvas');
const fallbackEl = document.getElementById('webgl-fallback');
const scrollTrackEl = document.getElementById('scroll-track');
const menuSectionEl = document.getElementById('menu-section');
const beatEls = Array.from(document.querySelectorAll('.beat-copy'));

if (IS_SCREENSHOT && loaderEl) {
  loaderEl.style.display = 'none';
}

// ============================================================================
// Interactive Menu Cards & Native Order Dialog
// ============================================================================

function setupInteractiveUI(onJumpToTop) {
  const orderModal = document.getElementById('order-modal');
  const brandHome = document.getElementById('brand-home');
  const backToTop = document.getElementById('back-to-top');

  [brandHome, backToTop].forEach((link) => {
    if (!link) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const root = document.documentElement;
      const prevBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      if (typeof onJumpToTop === 'function') onJumpToTop();
      requestAnimationFrame(() => {
        root.style.scrollBehavior = prevBehavior;
      });
    });
  });

  document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-open-dialog');
      const dlg = document.getElementById(targetId);
      if (dlg && typeof dlg.showModal === 'function') {
        dlg.showModal();
      }
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = btn.closest('dialog');
      if (dlg) dlg.close();
    });
  });

  if (orderModal) {
    orderModal.addEventListener('click', (e) => {
      if (e.target === orderModal) orderModal.close();
    });
  }

  // Menu section segmented size switcher (updates all 7 cards live)
  const pageSizeRadios = document.querySelectorAll('input[name="page-menu-size"]');
  const cardPriceEls = document.querySelectorAll('.juice-card__price[data-price-reguler]');
  const updateCardPrices = (size) => {
    cardPriceEls.forEach((el) => {
      const val = el.getAttribute(`data-price-${size}`);
      if (val) el.textContent = val;
    });
  };
  pageSizeRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) updateCardPrices(radio.value);
    });
  });

  // Order modal live price calculation and summary output
  const orderForm = document.getElementById('order-form');
  const variantSelect = document.getElementById('order-variant');
  const qtyInput = document.getElementById('order-qty');
  const totalEl = document.getElementById('order-total');
  const confirmationEl = document.getElementById('order-confirmation');
  const orderSizeRadios = document.querySelectorAll('input[name="order-size"]');

  const formatRupiah = (amount) => `Rp${Number(amount).toLocaleString('id-ID')}`;

  function updateOrderTotal() {
    if (!variantSelect || !qtyInput || !totalEl) return 0;
    const selectedOpt = variantSelect.selectedOptions[0];
    const size = document.querySelector('input[name="order-size"]:checked')?.value || 'reguler';
    const unitPrice = Number(selectedOpt?.getAttribute(`data-${size}`) || 18000);
    const qty = Math.max(1, Math.min(20, parseInt(qtyInput.value, 10) || 1));
    const total = unitPrice * qty;
    totalEl.textContent = formatRupiah(total);
    return total;
  }

  document.querySelectorAll('[data-order-variant]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenVariant = btn.getAttribute('data-order-variant');
      const activePageSize = document.querySelector('input[name="page-menu-size"]:checked')?.value || 'reguler';
      if (variantSelect && chosenVariant) variantSelect.value = chosenVariant;
      const matchingOrderRadio = document.querySelector(`input[name="order-size"][value="${activePageSize}"]`);
      if (matchingOrderRadio) matchingOrderRadio.checked = true;
      if (confirmationEl) confirmationEl.hidden = true;
      updateOrderTotal();
      if (orderModal && typeof orderModal.showModal === 'function') {
        orderModal.showModal();
      }
    });
  });

  if (variantSelect) variantSelect.addEventListener('change', updateOrderTotal);
  if (qtyInput) qtyInput.addEventListener('input', updateOrderTotal);
  orderSizeRadios.forEach((r) => r.addEventListener('change', updateOrderTotal));
  updateOrderTotal();

  if (orderForm && confirmationEl) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const total = updateOrderTotal();
      const variant = variantSelect.value;
      const qty = Math.max(1, Math.min(20, parseInt(qtyInput.value, 10) || 1));
      const sizeVal = document.querySelector('input[name="order-size"]:checked')?.value || 'reguler';
      const sizeLabels = { reguler: 'Reguler 400 ml', besar: 'Besar 600 ml', literan: 'Literan 1000 ml' };
      const sweet = document.querySelector('input[name="order-sweet"]:checked')?.value || 'Tanpa gula';
      const customerName = document.getElementById('order-name')?.value.trim() || 'Kakak';
      const note = document.getElementById('order-note')?.value.trim();

      const notePart = note ? ` Catatan: ${note}.` : '';
      confirmationEl.textContent =
        `Pesanan atas nama ${customerName} siap dicatat: ${qty}x ${variant} (${sizeLabels[sizeVal]}, ${sweet}) dengan estimasi total ${formatRupiah(total)}.${notePart} Tunjukkan ringkasan ini di kasir Warung Jus BangJamz Cirebon atau kirim lewat WhatsApp kasir kami.`;
      confirmationEl.hidden = false;
    });
  }
}

// ============================================================================
// Chroma-Targeted Studio Wall Recolor Shader (Preserves Fruit, Milk, Stone!)
// ============================================================================

// Bright daytime YIQ Hue Rotation stops across the 6 beats + Finale Hero Close-Up.
// Verified YIQ rotation wheel from original Sky Blue:
// Beat 1: Bright Sky Blue (0.00) -> Beat 2: Bright Tropical Teal (+0.55) -> Beat 3: Fresh Melon Green (+1.35)
// -> Beat 4: Bright Azure Blue (-0.15) -> Beat 5: Vivid Berry Violet (-1.25) -> Beat 6/Close-Up: Warm Coral-Berry (-2.15)
const HUE_STOPS = [
  { p: 0.00, hue: 0.00, sat: 1.08, bright: 1.28, wash: new THREE.Color(0x1e74ad) },
  { p: 0.19, hue: 0.58, sat: 1.10, bright: 1.22, wash: new THREE.Color(0x0f6866) },
  { p: 0.36, hue: 1.38, sat: 1.08, bright: 1.30, wash: new THREE.Color(0x218048) },
  { p: 0.53, hue: -0.14, sat: 1.14, bright: 1.26, wash: new THREE.Color(0x1c62ad) },
  { p: 0.70, hue: -1.25, sat: 1.15, bright: 1.28, wash: new THREE.Color(0x6d2c91) },
  { p: 0.85, hue: -2.18, sat: 1.10, bright: 1.30, wash: new THREE.Color(0x9e2c48) },
  { p: 0.98, hue: -2.24, sat: 1.08, bright: 1.34, wash: new THREE.Color(0xb03552) },
];

function sampleStudioMood(p, outWash) {
  if (p <= HUE_STOPS[0].p) {
    outWash.copy(HUE_STOPS[0].wash);
    return { hue: HUE_STOPS[0].hue, sat: HUE_STOPS[0].sat, bright: HUE_STOPS[0].bright };
  }
  const last = HUE_STOPS[HUE_STOPS.length - 1];
  if (p >= last.p) {
    outWash.copy(last.wash);
    return { hue: last.hue, sat: last.sat, bright: last.bright };
  }
  for (let i = 0; i < HUE_STOPS.length - 1; i++) {
    const a = HUE_STOPS[i];
    const b = HUE_STOPS[i + 1];
    if (p >= a.p && p <= b.p) {
      const t = smoothstep(a.p, b.p, p);
      outWash.copy(a.wash).lerp(b.wash, t);
      return {
        hue: lerp(a.hue, b.hue, t),
        sat: lerp(a.sat, b.sat, t),
        bright: lerp(a.bright, b.bright, t),
      };
    }
  }
  return { hue: 0, sat: 1, bright: 1.14 };
}

function createFlowStageMaterial() {
  return new THREE.ShaderMaterial({
    transparent: false,
    depthWrite: false,
    uniforms: {
      uMap: { value: null },
      uTexelSize: { value: new THREE.Vector2(1 / 1280, 1 / 720) },
      uSharpness: { value: 0.54 },
      uHeroMode: { value: 1.0 },
      uPocketStrength: { value: 1.0 },
      uPortraitFit: { value: 0.0 },
      uPortraitScale: { value: 1.0 },
      uHueShift: { value: 0.0 },
      uSatBoost: { value: 1.06 },
      uBrightBoost: { value: 1.14 },
      uWashColor: { value: new THREE.Color(0x1b6ca0) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec2 uTexelSize;
      uniform float uSharpness;
      uniform float uHeroMode;
      uniform float uPocketStrength;
      uniform float uPortraitFit;
      uniform float uPortraitScale;
      uniform float uHueShift;
      uniform float uSatBoost;
      uniform float uBrightBoost;
      uniform vec3 uWashColor;
      varying vec2 vUv;

      // Exact YIQ hue rotation preserves luminance (Y) 100% identically -> zero H.264 chroma blocking!
      vec3 rotateHueYIQ(vec3 c, float angle, float satMul, float brightMul) {
        float y = clamp(dot(c, vec3(0.299, 0.587, 0.114)) * brightMul, 0.0, 1.0);
        float i = dot(c, vec3(0.596, -0.274, -0.322));
        float q = dot(c, vec3(0.211, -0.523, 0.312));
        float cs = cos(angle);
        float sn = sin(angle);
        float i2 = (i * cs - q * sn) * satMul;
        float q2 = (i * sn + q * cs) * satMul;
        return clamp(vec3(
          y + 0.956 * i2 + 0.621 * q2,
          y - 0.272 * i2 - 0.647 * q2,
          y - 1.106 * i2 + 1.703 * q2
        ), 0.0, 1.0);
      }

      void main() {
        // On portrait mobile Hero, fit full 16:9 fruit pair flush at bottom while extending seamless sky upward
        vec2 fitUv = vec2(
          (vUv.x - 0.5) * uPortraitScale + 0.5,
          vUv.y * uPortraitScale
        );
        vec2 sampleUv = clamp(mix(vUv, fitUv, uPortraitFit), vec2(0.002), vec2(0.998));

        vec3 c = texture2D(uMap, sampleUv).rgb;

        // 5-tap GPU Contrast-Adaptive Sharpening (Unsharp Mask) for crisp fruit & glass detail
        vec3 n = texture2D(uMap, clamp(sampleUv + vec2(0.0, uTexelSize.y), vec2(0.002), vec2(0.998))).rgb;
        vec3 s = texture2D(uMap, clamp(sampleUv - vec2(0.0, uTexelSize.y), vec2(0.002), vec2(0.998))).rgb;
        vec3 e = texture2D(uMap, clamp(sampleUv + vec2(uTexelSize.x, 0.0), vec2(0.002), vec2(0.998))).rgb;
        vec3 w = texture2D(uMap, clamp(sampleUv - vec2(uTexelSize.x, 0.0), vec2(0.002), vec2(0.998))).rgb;
        vec3 avg = 0.25 * (n + s + e + w);
        vec3 detail = clamp(c - avg, -0.14, 0.14);
        vec3 col = clamp(c + detail * uSharpness, 0.0, 1.0);

        // Ultra-wide smooth blue affinity weight (keeps red strawberry, orange citrus,
        // green mint, pure white milk, and pale limestone completely natural and crisp!)
        float blueDominance = col.b - max(col.r, col.g * 0.78);
        float blueWeight = smoothstep(0.02, 0.26, blueDominance);

        vec3 rotated = rotateHueYIQ(col, uHueShift, uSatBoost, uBrightBoost);
        vec3 graded = mix(col, rotated, blueWeight);

        // Soft studio ambient wash on the empty copy pocket (fades to 0 during Finale Close-Up)
        float topPocket = smoothstep(0.45, 0.96, vUv.y) * uHeroMode;
        float leftPocket = (1.0 - smoothstep(0.24, 0.60, vUv.x)) * (1.0 - uHeroMode) * smoothstep(0.18, 0.34, vUv.y);
        float pocketMask = clamp(topPocket * 0.44 + leftPocket * 0.48, 0.0, 0.50) * uPocketStrength;

        vec3 finalCol = mix(graded, uWashColor, pocketMask * 0.64);
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });
}

function createSparkleTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size * 0.4, size * 0.38, 1, size * 0.5, size * 0.5, size * 0.48);
  g.addColorStop(0.0, 'rgba(255, 255, 255, 0.95)');
  g.addColorStop(0.45, 'rgba(248, 252, 255, 0.55)');
  g.addColorStop(1.0, 'rgba(248, 252, 255, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// Three.js Nano Flow 3D Stage with GPU Sliding-Window Memory Manager
// ============================================================================

class NanoFlowStage {
  constructor() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.aspect = this.width / Math.max(1, this.height);

    // Hide unused second canvas cleanly
    if (fgCanvas) fgCanvas.style.display = 'none';

    this.renderer = new THREE.WebGLRenderer({
      canvas: bgCanvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: IS_SCREENSHOT,
    });
    const maxDpr = IS_SCREENSHOT ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(maxDpr);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.setClearColor(0xc8eaf8, 1);

    this.maxAnisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy() || 1);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, this.aspect, 0.1, 100);
    this.camera.position.set(0, 0, 10);

    // Main 16:9 Flow Sequence Plane
    this.videoMat = createFlowStageMaterial();
    this.videoMesh = new THREE.Mesh(new THREE.PlaneGeometry(ASPECT_16_9, 1), this.videoMat);
    this.videoMesh.position.set(0, 0, 0);
    this.scene.add(this.videoMesh);

    // Lightweight 3D floating dew/light particles in front of plane for real depth parallax
    this.buildParticles();

    // Sliding-window GPU texture cache
    this.loader = new THREE.TextureLoader();
    this.textures = new Map();       // frameIdx -> THREE.Texture
    this.loading = new Map();        // frameIdx -> Promise
    this.activeFrameIdx = -1;
    this.lastValidTexture = null;

    this.pointerTarget = { x: 0, y: 0 };
    this.pointerCurrent = { x: 0, y: 0 };
    this.scrollTarget = FORCED_P ?? 0;
    this.scrollCurrent = FORCED_P ?? 0;
    this._wallColor = new THREE.Color(0xc8eaf8);
  }

  buildParticles() {
    const count = 24;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + i * 0.8;
      const radius = 1.6 + ((i * 37) % 100) / 28;
      positions[i * 3] = Math.cos(angle) * radius * 1.45;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.72;
      positions[i * 3 + 2] = 1.6 + ((i * 53) % 100) / 55;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.sparkleMat = new THREE.PointsMaterial({
      map: createSparkleTexture(),
      color: 0xffffff,
      size: 0.12,
      transparent: true,
      opacity: REDUCED_MOTION ? 0 : 0.42,
      depthWrite: false,
    });
    this.sparklePoints = new THREE.Points(geo, this.sparkleMat);
    this.sparklePoints.visible = !REDUCED_MOTION;
    this.scene.add(this.sparklePoints);
  }

  loadFrame(idx) {
    const i = clamp(Math.round(idx), 0, TOTAL_FRAMES - 1);
    if (this.textures.has(i)) return Promise.resolve(this.textures.get(i));
    if (this.loading.has(i)) return this.loading.get(i);

    const url = FRAME_URLS[i];
    const prom = new Promise((resolve) => {
      this.loader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.generateMipmaps = false;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.anisotropy = this.maxAnisotropy;
          this.textures.set(i, tex);
          this.loading.delete(i);
          resolve(tex);
        },
        undefined,
        () => {
          this.loading.delete(i);
          resolve(null);
        }
      );
    });
    this.loading.set(i, prom);
    return prom;
  }

  manageWindow(centerIdx) {
    if (IS_SCREENSHOT) return;

    const prefetchAhead = 45;
    const prefetchBehind = 18;
    const disposeDist = 180;

    // Warm-load nearby frames smoothly (prioritizing forward scroll direction)
    const lo = Math.max(0, centerIdx - prefetchBehind);
    const hi = Math.min(TOTAL_FRAMES - 1, centerIdx + prefetchAhead);
    for (let i = centerIdx; i <= hi; i++) {
      if (!this.textures.has(i) && !this.loading.has(i)) this.loadFrame(i);
    }
    for (let i = centerIdx - 1; i >= lo; i--) {
      if (!this.textures.has(i) && !this.loading.has(i)) this.loadFrame(i);
    }

    // Dispose far-offscreen GPU textures to keep mobile VRAM safe (keep key beat anchors pinned)
    for (const [idx, tex] of this.textures.entries()) {
      if (idx === 0 || idx === TOTAL_FRAMES - 1 || idx % 119 === 0) continue;
      if (Math.abs(idx - centerIdx) > disposeDist) {
        tex.dispose();
        this.textures.delete(idx);
      }
    }
  }

  getNearestLoadedTexture(targetIdx) {
    if (this.textures.has(targetIdx)) return this.textures.get(targetIdx);
    for (let d = 1; d <= 60; d++) {
      if (targetIdx - d >= 0 && this.textures.has(targetIdx - d)) return this.textures.get(targetIdx - d);
      if (targetIdx + d < TOTAL_FRAMES && this.textures.has(targetIdx + d)) return this.textures.get(targetIdx + d);
    }
    // Never flash back to frame 0 mid-scroll over slower networks: hold current visible frame until loaded!
    return this.lastValidTexture || this.textures.get(0) || null;
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.aspect = this.width / Math.max(1, this.height);
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height, false);
  }

  progressToFrameIndex(p) {
    // Map scroll progress p = 0.00 .. 0.82 across all 596 Flow frames, leaving p = 0.82 .. 1.00
    // for Beat 6 Finale hold + centered Finale Hero Close-Up zoom before the white Menu section.
    const activeP = clamp(p / 0.82, 0, 1);
    return clamp(Math.round(activeP * (TOTAL_FRAMES - 1)), 0, TOTAL_FRAMES - 1);
  }

  applyState(p) {
    const isPortrait = this.aspect < 0.92;
    const px = REDUCED_MOTION || IS_SCREENSHOT || IS_COARSE_POINTER ? 0 : this.pointerCurrent.x;
    const py = REDUCED_MOTION || IS_SCREENSHOT || IS_COARSE_POINTER ? 0 : this.pointerCurrent.y;

    // 1. Update active Flow sequence frame texture & exact texel size for GPU sharpening
    const frameIdx = this.progressToFrameIndex(p);
    this.manageWindow(frameIdx);
    const tex = this.getNearestLoadedTexture(frameIdx);
    if (tex) {
      this.lastValidTexture = tex;
      if (this.videoMat.uniforms.uMap.value !== tex) {
        this.videoMat.uniforms.uMap.value = tex;
        const tw = tex.image?.naturalWidth || tex.image?.width || 1280;
        const th = tex.image?.naturalHeight || tex.image?.height || 720;
        this.videoMat.uniforms.uTexelSize.value.set(1 / tw, 1 / th);
        this.activeFrameIdx = frameIdx;
      }
    }

    // 2. Finale Hero Close-Up progress (p = 0.89 .. 0.985)
    const closeUpT = smoothstep(0.89, 0.985, p);

    // 3. Bright daytime YIQ studio lighting mood shift per scroll beat
    const heroMode = 1 - smoothstep(0.04, 0.13, p);
    const mood = sampleStudioMood(p, this._wallColor);
    this.videoMat.uniforms.uHeroMode.value = heroMode;
    this.videoMat.uniforms.uPocketStrength.value = 1 - closeUpT;
    this.videoMat.uniforms.uHueShift.value = mood.hue;
    this.videoMat.uniforms.uSatBoost.value = mood.sat;
    this.videoMat.uniforms.uBrightBoost.value = mood.bright;
    this.videoMat.uniforms.uWashColor.value.copy(this._wallColor);
    this.renderer.setClearColor(this._wallColor, 1);

    // 4. PerspectiveCamera & Full-Bleed Overscan Cover Plane (+ Finale Hero Close-Up Zoom)
    const camZ = 10.0;
    this.camera.position.set(px * 0.22, -py * 0.14, camZ);
    this.camera.lookAt(px * 0.06, -py * 0.04, 0);

    const visH = 2 * camZ * Math.tan((this.camera.fov * Math.PI) / 360);
    const visW = visH * this.aspect;
    const overscan = isPortrait ? 1.04 : 1.07;
    const baseCoverH = Math.max(visH, visW / ASPECT_16_9) * overscan;

    const closeUpZoom = lerp(1.0, isPortrait ? 1.24 : 1.36, closeUpT);
    const coverH = baseCoverH * closeUpZoom;
    const coverW = coverH * ASPECT_16_9;

    // On desktop, smoothly glide the finished glass from right-center (x=64%) to exact screen
    // center (x=50%) during Finale Hero Close-Up while zooming in to emphasize refreshment!
    let panX = -px * 0.16 - closeUpT * coverW * 0.152;
    let panY = py * 0.09 + closeUpT * coverH * 0.062;
    let portraitFit = 0;
    let portraitScale = 1;
    if (isPortrait) {
      const maxPanX = Math.max(0, (coverW - visW) * 0.48);
      const glassCenterBias = smoothstep(0.22, 0.36, p);
      panX = -glassCenterBias * Math.min(maxPanX, coverW * 0.14);
      panY = -smoothstep(0.15, 0.32, p) * 0.38 + closeUpT * coverH * 0.05;

      // Fit both whole strawberry and orange cleanly side-by-side at Hero on portrait mobile
      portraitFit = 1 - smoothstep(0.08, 0.26, p);
      portraitScale = clamp((coverW / Math.max(0.01, visW)) * 0.70, 1.0, 2.72);
    }

    this.videoMat.uniforms.uPortraitFit.value = portraitFit;
    this.videoMat.uniforms.uPortraitScale.value = portraitScale;
    this.videoMesh.scale.set(coverH, coverH, 1);
    this.videoMesh.position.set(panX, panY, 0);

    // 5. Subtle 3D dew/light particles drifting with opposing pointer depth
    if (this.sparklePoints.visible) {
      this.sparklePoints.position.set(px * 0.55, py * 0.35 - p * 1.1, 0);
      this.sparkleMat.opacity = lerp(0.36, 0.48, closeUpT);
    }

    // 6. Hero Monumental Cover Title (unobstructed upper sky at p = 0, fades cleanly on scroll)
    const heroFadeOut = 1 - smoothstep(0.025, 0.095, p);
    if (heroSandwichEl) {
      const titleDriftY = -smoothstep(0.0, 0.095, p) * 90;
      heroSandwichEl.style.opacity = String(heroFadeOut.toFixed(4));
      heroSandwichEl.style.transform = `translate3d(${(-px * 10).toFixed(1)}px, ${(titleDriftY - py * 6).toFixed(1)}px, 0)`;
      heroSandwichEl.style.visibility = heroFadeOut > 0.01 ? 'visible' : 'hidden';
    }

    // 7. Corner Header (hidden at p = 0, auto-adapts to dark/light wall and white Menu section)
    if (cornerHeaderEl) {
      const showHeader = p >= 0.05;
      const overMenu =
        !IS_SCREENSHOT &&
        menuSectionEl &&
        menuSectionEl.getBoundingClientRect().top <= 96;
      cornerHeaderEl.classList.toggle('is-visible', showHeader || overMenu);
      cornerHeaderEl.classList.toggle('is-over-menu', Boolean(overMenu));
      cornerHeaderEl.classList.toggle('is-dark-bg', !overMenu);
      if (showHeader || overMenu) {
        cornerHeaderEl.removeAttribute('inert');
      } else {
        cornerHeaderEl.setAttribute('inert', '');
      }
    }

    // 8. Narrative HTML DOM Beat Copy Windows synced to the 5 Flow Clips + Finale Close-Up fade
    const beatWindows = {
      1: [0.00, 0.00, 0.035, 0.09], // Hero Tagline
      2: [0.12, 0.16, 0.23, 0.28],  // Beat 2: Belah Buah (01-split end)
      3: [0.30, 0.34, 0.40, 0.45],  // Beat 3: Gelas Kosong (02-to-glass end)
      4: [0.47, 0.51, 0.57, 0.62],  // Beat 4: Tuang Susu (03-pour-milk peak)
      5: [0.64, 0.68, 0.74, 0.78],  // Beat 5: Buah Masuk dan Cipratan (04-fruit-splash peak)
      6: [0.80, 0.83, 0.88, 0.915], // Beat 6: Finale Sajian Akhir (fades cleanly into centered Close-Up!)
    };

    for (const el of beatEls) {
      const id = Number(el.dataset.beat);
      const [in0, in1, out0, out1] = beatWindows[id];
      let alpha = 1;
      if (id === 1) {
        alpha = 1 - smoothstep(out0, out1, p);
      } else {
        alpha = smoothstep(in0, in1, p) * (1 - smoothstep(out0, out1, p));
      }

      const visible = alpha > 0.015;
      el.hidden = !visible;
      if (visible) {
        const yOffset =
          id === 1
            ? -smoothstep(out0, out1, p) * 24
            : (1 - smoothstep(in0, in1, p)) * 20 - smoothstep(out0, out1, p) * 16;
        el.style.opacity = String(alpha.toFixed(4));
        if (id === 1) {
          el.style.transform = `translate3d(-50%, ${yOffset.toFixed(1)}px, 0)`;
        } else {
          el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
        }
      }
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  jumpToTop() {
    this.scrollTarget = 0;
    this.scrollCurrent = 0;
    this.applyState(0);
    this.render();
  }
}

// ============================================================================
// Boot Sequence
// ============================================================================

async function boot() {
  let stage = null;
  setupInteractiveUI(() => {
    if (stage) stage.jumpToTop();
  });

  try {
    stage = new NanoFlowStage();
  } catch (err) {
    console.warn('WebGL unavailable, switching to static fallback:', err);
    if (fallbackEl) fallbackEl.hidden = false;
    if (loaderEl) loaderEl.classList.add('is-ready');
    document.body.id = 'screenshot-ready';
    return;
  }

  const getScrollProgress = () => {
    if (FORCED_P !== null) return FORCED_P;
    const trackRange = scrollTrackEl
      ? Math.max(1, scrollTrackEl.offsetHeight - window.innerHeight)
      : Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return clamp(window.scrollY / trackRange, 0, 1);
  };

  const initialP = getScrollProgress();
  const initialIdx = stage.progressToFrameIndex(initialP);
  if (loaderStatusEl) loaderStatusEl.textContent = 'Menyiapkan animasi 60fps...';

  // Ensure exact initial frame is loaded before first render
  await Promise.race([
    stage.loadFrame(initialIdx),
    new Promise((r) => setTimeout(r, 8000)),
  ]);

  stage.scrollTarget = initialP;
  stage.scrollCurrent = initialP;
  stage.applyState(initialP);
  stage.render();

  if (loaderEl) {
    if (IS_SCREENSHOT) {
      loaderEl.style.display = 'none';
    } else {
      loaderEl.classList.add('is-ready');
    }
  }

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  stage.applyState(initialP);
  stage.render();
  document.body.id = 'screenshot-ready';

  if (IS_SCREENSHOT) {
    return;
  }

  // Gently warm-load Beat 1 frames + 5 clip anchor frames right after initial render
  for (const anchor of [119, 238, 357, 476, TOTAL_FRAMES - 1]) {
    stage.loadFrame(anchor);
  }
  for (let i = 1; i <= 36; i++) {
    stage.loadFrame(i);
  }

  window.addEventListener(
    'scroll',
    () => {
      stage.scrollTarget = getScrollProgress();
    },
    { passive: true }
  );

  if (!IS_COARSE_POINTER && !REDUCED_MOTION) {
    window.addEventListener(
      'pointermove',
      (e) => {
        stage.pointerTarget.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        stage.pointerTarget.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      },
      { passive: true }
    );
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      stage.resize();
      stage.applyState(stage.scrollCurrent);
      stage.render();
    }, 80);
  });

  // Frame-rate-independent Scroll Velocity Clamping + Smooth Damping
  // Prevents frantic trackpad swipes from feeling rushed or skipping story beats.
  const MAX_SCROLL_VEL = 0.24; // max progress/sec (~4.1s full top-to-bottom cinematic glide)
  let lastNow = performance.now();

  function tick(now) {
    const dt = clamp((now - lastNow) / 1000, 0.001, 0.05);
    lastNow = now;

    if (REDUCED_MOTION) {
      stage.scrollCurrent = stage.scrollTarget;
      stage.pointerCurrent.x = 0;
      stage.pointerCurrent.y = 0;
    } else {
      const smoothFactor = 1 - Math.exp(-8.5 * dt);
      const desiredDelta = (stage.scrollTarget - stage.scrollCurrent) * smoothFactor;
      const maxStep = MAX_SCROLL_VEL * dt;
      const clampedDelta = clamp(desiredDelta, -maxStep, maxStep);
      stage.scrollCurrent += clampedDelta;

      if (Math.abs(stage.scrollCurrent - stage.scrollTarget) < 0.00012) {
        stage.scrollCurrent = stage.scrollTarget;
      }

      const ptrFactor = 1 - Math.exp(-6.0 * dt);
      stage.pointerCurrent.x = lerp(stage.pointerCurrent.x, stage.pointerTarget.x, ptrFactor);
      stage.pointerCurrent.y = lerp(stage.pointerCurrent.y, stage.pointerTarget.y, ptrFactor);
    }

    stage.applyState(stage.scrollCurrent);
    stage.render();
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

boot();
