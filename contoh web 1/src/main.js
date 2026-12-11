import * as THREE from 'three';
import './style.css';
import { createSceneSetup } from './scene/setup.js';
import { createLaptop } from './scene/laptop.js';
import { createSmartphone } from './scene/smartphone.js';

// ============================================================================
// 1. INITIALIZE THREE.JS STUDIO & 3D ASSEMBLIES (JAMZBOOK PRO & JAMZPHONE X)
// ============================================================================
const canvas = document.getElementById('webgl-canvas');
const { renderer, scene, camera, controls, particles } = createSceneSetup(canvas);

const laptop = createLaptop();
const phone = createSmartphone();

scene.add(laptop.root);
scene.add(phone.root);

// Initial heroic placement
laptop.root.position.set(1.05, -0.35, 0);
laptop.root.rotation.set(0.18, -0.45, 0);

phone.root.position.set(3.25, 0.12, 0.65);
phone.root.rotation.set(0.08, -0.55, 0.04);

// ============================================================================
// 2. INTERACTIVE STATE & DOM REFERENCES
// ============================================================================
const state = {
  manualExplode: false,
  targetExplode: 0,
  currentExplode: 0,

  deviceFocus: 'both', // 'both' | 'laptop' | 'phone'
  zoomMode: false, // Unlocks scroll-to-zoom on OrbitControls
  userDragged: false, // True when user drags 3D freely in any section
  showPins: true,
  xray: false,

  // Active Magnifier Inspector state
  activeHotspot: null,
  magnifierCamTarget: new THREE.Vector3(),
  magnifierLookTarget: new THREE.Vector3(),

  // Smoothly interpolated targets
  camPos: new THREE.Vector3(0, 1.85, 9.2),
  camLook: new THREE.Vector3(0.45, 0.18, 0),
  laptopPos: new THREE.Vector3(1.05, -0.35, 0),
  laptopRot: new THREE.Euler(0.18, -0.45, 0),
  laptopScale: 0.9,
  phonePos: new THREE.Vector3(3.25, 0.12, 0.65),
  phoneRot: new THREE.Euler(0.08, -0.55, 0.04),
  phoneScale: 0.95,

  pointerX: 0,
  pointerY: 0,
};

const explodeSlider = document.getElementById('explode-slider');
const explodePct = document.getElementById('explode-pct');
const deviceSwitcher = document.getElementById('device-switcher');
const finishSwitcher = document.getElementById('finish-switcher');
const btnXray = document.getElementById('btn-xray');
const btnPins = document.getElementById('btn-pins');
const btnOrbit = document.getElementById('btn-orbit');
const btnInspectNav = document.getElementById('btn-inspect-mode');
const btnHeroExplode = document.getElementById('btn-hero-explode');
const navLinks = document.querySelectorAll('.nav-link');

// Magnifier & Detail Panel elements
const hotspotsLayer = document.getElementById('hotspots-layer');
const magnifierReticle = document.getElementById('magnifier-reticle');
const detailPanel = document.getElementById('detail-panel');
const detailCounter = document.getElementById('detail-counter');
const detailCategory = document.getElementById('detail-category');
const detailTitle = document.getElementById('detail-title');
const detailDesc = document.getElementById('detail-desc');
const detailMetrics = document.getElementById('detail-metrics');
const btnDetailClose = document.getElementById('btn-detail-close');
const btnDetailPrev = document.getElementById('btn-detail-prev');
const btnDetailNext = document.getElementById('btn-detail-next');

// ============================================================================
// 3. CLICKABLE HOTSPOT PINS + 3D MAGNIFIER INSPECTOR
// ============================================================================
const allHotspots = [...laptop.hotspots, ...phone.hotspots];
const hotspotEls = new Map();

function getDeviceHotspots(device) {
  return device === 'laptop' ? laptop.hotspots : phone.hotspots;
}

function openMagnifier(hotspot) {
  state.activeHotspot = hotspot;
  state.userDragged = false;
  document.body.classList.add('magnifier-active');

  // Ghost / make non-selected layers transparent so the inspected part is 100% unobstructed!
  if (hotspot.device === 'laptop') {
    laptop.setFocusLayer(hotspot.layerName);
    phone.setFocusLayer('__none__');
  } else {
    phone.setFocusLayer(hotspot.layerName);
    laptop.setFocusLayer('__none__');
  }

  // Ensure device is exploded enough to inspect internal components clearly
  if (state.targetExplode < 0.85) {
    state.manualExplode = true;
    state.targetExplode = 0.92;
    explodeSlider.value = '92';
    explodePct.textContent = '92%';
  }

  // Highlight active pin
  hotspotEls.forEach((el, id) => {
    el.classList.toggle('active-pin', id === hotspot.id);
  });

  // Populate detail panel
  const groupList = getDeviceHotspots(hotspot.device);
  const idx = groupList.findIndex((h) => h.id === hotspot.id);
  const numStr = String(idx + 1).padStart(2, '0');
  const totStr = String(groupList.length).padStart(2, '0');

  detailCounter.textContent = `${numStr} / ${totStr} • ${hotspot.deviceName.toUpperCase()}`;
  detailCategory.textContent = hotspot.category;
  detailTitle.textContent = hotspot.title;
  detailDesc.textContent = hotspot.description;
  detailMetrics.innerHTML = hotspot.metrics
    .map(
      (m) => `
      <div class="detail-metric-box">
        <div class="detail-metric-val">${m.value}</div>
        <div class="detail-metric-lbl">${m.label}</div>
      </div>`
    )
    .join('');

  detailPanel.classList.add('open');
  detailPanel.setAttribute('aria-hidden', 'false');
  magnifierReticle.classList.add('active');
}

function closeMagnifier() {
  if (!state.activeHotspot) return;
  state.activeHotspot = null;
  state.userDragged = false;
  // Restore full solid opacity on all layers
  laptop.setFocusLayer(null);
  phone.setFocusLayer(null);
  document.body.classList.remove('magnifier-active');
  detailPanel.classList.remove('open');
  detailPanel.setAttribute('aria-hidden', 'true');
  magnifierReticle.classList.remove('active');
  hotspotEls.forEach((el) => el.classList.remove('active-pin'));
}

function stepMagnifier(delta) {
  if (!state.activeHotspot) return;
  const list = getDeviceHotspots(state.activeHotspot.device);
  const idx = list.findIndex((h) => h.id === state.activeHotspot.id);
  const nextIdx = (idx + delta + list.length) % list.length;
  openMagnifier(list[nextIdx]);
}

allHotspots.forEach((h) => {
  const el = document.createElement('div');
  el.className = 'hotspot-pin';
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  el.title = `Klik untuk Magnifier & Detail: ${h.title}`;
  el.innerHTML = `
    <span class="hotspot-dot"></span>
    <div class="hotspot-card">
      <div class="hotspot-title">
        <span>${h.title}</span>
        <span class="hotspot-magnify-icon">🔍</span>
      </div>
      <div class="hotspot-spec">${h.spec}</div>
    </div>
  `;
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    openMagnifier(h);
  });
  hotspotsLayer.appendChild(el);
  hotspotEls.set(h.id, el);
});

btnDetailClose.addEventListener('click', closeMagnifier);
btnDetailPrev.addEventListener('click', () => stepMagnifier(-1));
btnDetailNext.addEventListener('click', () => stepMagnifier(1));

window.addEventListener('keydown', (e) => {
  if (!state.activeHotspot) return;
  if (e.key === 'Escape') closeMagnifier();
  if (e.key === 'ArrowRight') stepMagnifier(1);
  if (e.key === 'ArrowLeft') stepMagnifier(-1);
});

// ============================================================================
// 4. ALWAYS-ON 360° DRAG + CONTROL DOCK WIRING
// ============================================================================
// Whenever user drags on the 3D canvas in ANY section, hand camera over smoothly
controls.addEventListener('start', () => {
  state.userDragged = true;
});

// Smart Click-Outside to Exit Magnifier:
// Quick tap/click (< 6px movement) on canvas exits Magnifier back to previous view,
// while dragging (>= 6px) keeps rotating the magnified 3D component freely!
let downX = 0;
let downY = 0;
canvas.addEventListener('pointerdown', (e) => {
  downX = e.clientX;
  downY = e.clientY;
});
canvas.addEventListener('pointerup', (e) => {
  if (!state.activeHotspot) return;
  const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
  if (dist < 6) {
    closeMagnifier();
  }
});

function setZoomMode(enabled) {
  state.zoomMode = enabled;
  controls.enableZoom = enabled;
  document.body.classList.toggle('orbit-active', enabled);
  btnOrbit.classList.toggle('active', enabled);
  btnInspectNav.classList.toggle('active', enabled);
  if (enabled) {
    state.userDragged = true;
    controls.target.copy(state.camLook);
    controls.update();
  } else {
    state.userDragged = false;
  }
}

function setDeviceFocus(focus) {
  state.deviceFocus = focus;
  deviceSwitcher.querySelectorAll('.pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.device === focus);
  });
}

// Slider input
explodeSlider.addEventListener('input', (e) => {
  state.manualExplode = true;
  state.targetExplode = Number(e.target.value) / 100;
  explodePct.textContent = `${e.target.value}%`;
});

// Quick hero explode button
btnHeroExplode.addEventListener('click', () => {
  state.manualExplode = true;
  const next = state.targetExplode > 0.5 ? 0 : 1;
  state.targetExplode = next;
  explodeSlider.value = String(Math.round(next * 100));
  explodePct.textContent = `${Math.round(next * 100)}%`;
  btnHeroExplode.textContent = next > 0.5 ? 'Gabungkan Kembali' : 'Explode Sekarang';
});

// Device focus switcher
deviceSwitcher.addEventListener('click', (e) => {
  const btn = e.target.closest('.pill-btn');
  if (!btn) return;
  closeMagnifier();
  setDeviceFocus(btn.dataset.device);
  state.manualExplode = true;
  if (!state.zoomMode) {
    setZoomMode(true);
  }
});

// Material finish swatches
finishSwitcher.addEventListener('click', (e) => {
  const swatch = e.target.closest('.swatch');
  if (!swatch) return;
  const finish = swatch.dataset.finish;
  finishSwitcher.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
  swatch.classList.add('active');
  laptop.setFinish(finish);
  phone.setFinish(finish);
});

// X-Ray wireframe toggle
btnXray.addEventListener('click', () => {
  state.xray = !state.xray;
  btnXray.classList.toggle('active', state.xray);
  laptop.setWireframe(state.xray);
  phone.setWireframe(state.xray);
});

// Hotspot labels toggle
btnPins.addEventListener('click', () => {
  state.showPins = !state.showPins;
  btnPins.classList.toggle('active', state.showPins);
});

// Scroll-Zoom 360° toggle
btnOrbit.addEventListener('click', () => setZoomMode(!state.zoomMode));
btnInspectNav.addEventListener('click', () => {
  closeMagnifier();
  if (!state.zoomMode) {
    document.getElementById('lab').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      setZoomMode(true);
      state.manualExplode = true;
      state.targetExplode = 0.85;
      explodeSlider.value = '85';
      explodePct.textContent = '85%';
    }, 350);
  } else {
    setZoomMode(false);
  }
});

// Subtle mouse parallax
window.addEventListener('pointermove', (e) => {
  state.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
  state.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
});

// Scrolling smoothly returns camera to storytelling choreography & closes magnifier
let lastScrollY = window.scrollY;
window.addEventListener(
  'scroll',
  () => {
    if (Math.abs(window.scrollY - lastScrollY) > 65) {
      state.manualExplode = false;
      state.userDragged = false;
      if (state.activeHotspot) closeMagnifier();
      lastScrollY = window.scrollY;
    }
  },
  { passive: true }
);

// ============================================================================
// 5. SCROLL-DRIVEN STORYTELLING CHOREOGRAPHY
// ============================================================================
function updateStoryTargets() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);

  const activeIdx = Math.min(3, Math.round(progress * 3));
  navLinks.forEach((link, idx) => link.classList.toggle('active', idx === activeIdx));

  // If user explicitly locked Zoom Mode in the dock
  if (state.zoomMode) {
    if (state.deviceFocus === 'laptop') {
      state.laptopPos.set(0, -0.25, 0);
      state.laptopRot.set(0.14, -0.32, 0);
      state.laptopScale = 1.02;
      state.phonePos.set(9.5, 0, -4);
      state.phoneScale = 0.01;
      state.camLook.set(0, 0.2, 0);
    } else if (state.deviceFocus === 'phone') {
      state.laptopPos.set(-11, -0.5, -4);
      state.laptopScale = 0.01;
      state.phonePos.set(0, 0.15, 0);
      state.phoneRot.set(0.08, -0.55, 0);
      state.phoneScale = 1.22;
      state.camLook.set(0, 0.15, 0);
    } else {
      state.laptopPos.set(-1.3, -0.25, 0);
      state.laptopRot.set(0.14, -0.25, 0);
      state.laptopScale = 0.9;
      state.phonePos.set(2.15, 0.18, 0.45);
      state.phoneRot.set(0.08, -0.62, 0);
      state.phoneScale = 1.02;
      state.camLook.set(0.2, 0.12, 0);
    }
    return;
  }

  const isCompact = window.innerWidth < 960;
  const zBoost = isCompact ? 1.32 : 1.0;

  if (progress < 0.33) {
    const t = THREE.MathUtils.smoothstep(progress, 0.04, 0.3);
    setDeviceFocus(t > 0.6 ? 'laptop' : 'both');

    if (!state.manualExplode) {
      state.targetExplode = THREE.MathUtils.lerp(0.0, 0.92, t);
    }

    state.laptopPos.set(
      THREE.MathUtils.lerp(isCompact ? 0.2 : 1.05, isCompact ? 0.0 : 1.35, t),
      THREE.MathUtils.lerp(-0.35, -0.05, t),
      THREE.MathUtils.lerp(0, 0.2, t)
    );
    state.laptopRot.set(
      THREE.MathUtils.lerp(0.18, 0.22, t),
      THREE.MathUtils.lerp(-0.45, -0.56, t),
      0
    );
    state.laptopScale = THREE.MathUtils.lerp(0.9, 0.94, t);

    state.phonePos.set(
      THREE.MathUtils.lerp(isCompact ? 2.15 : 3.25, 9.5, t),
      THREE.MathUtils.lerp(0.12, 0.8, t),
      THREE.MathUtils.lerp(0.65, -2.5, t)
    );
    state.phoneRot.set(0.08, -0.52, 0.04);
    state.phoneScale = THREE.MathUtils.lerp(0.95, 0.15, t);

    state.camPos.set(
      THREE.MathUtils.lerp(0, 0.35, t),
      THREE.MathUtils.lerp(1.85, 2.05, t),
      THREE.MathUtils.lerp(9.2, 8.1, t) * zBoost
    );
    state.camLook.set(
      THREE.MathUtils.lerp(0.45, 0.4, t),
      THREE.MathUtils.lerp(0.18, 0.22, t),
      0
    );
  } else if (progress < 0.68) {
    const t = THREE.MathUtils.smoothstep(progress, 0.36, 0.63);
    setDeviceFocus(t > 0.5 ? 'phone' : 'laptop');

    if (!state.manualExplode) {
      state.targetExplode = 0.92;
    }

    state.laptopPos.set(
      THREE.MathUtils.lerp(isCompact ? 0.0 : 1.35, -11.0, t),
      THREE.MathUtils.lerp(-0.05, -0.8, t),
      THREE.MathUtils.lerp(0.2, -3.0, t)
    );
    state.laptopRot.set(0.22, -0.56 - t * 0.4, 0);
    state.laptopScale = THREE.MathUtils.lerp(0.94, 0.12, t);

    state.phonePos.set(
      THREE.MathUtils.lerp(9.5, isCompact ? 0.0 : -1.15, t),
      THREE.MathUtils.lerp(0.8, 0.25, t),
      THREE.MathUtils.lerp(-2.5, 0.3, t)
    );
    state.phoneRot.set(
      THREE.MathUtils.lerp(0.08, 0.12, t),
      THREE.MathUtils.lerp(-0.52, -0.76, t),
      THREE.MathUtils.lerp(0.04, -0.04, t)
    );
    state.phoneScale = THREE.MathUtils.lerp(0.15, 1.15, t);

    state.camPos.set(
      THREE.MathUtils.lerp(0.35, -0.3, t),
      THREE.MathUtils.lerp(2.05, 0.95, t),
      THREE.MathUtils.lerp(8.1, 7.0, t) * zBoost
    );
    state.camLook.set(
      THREE.MathUtils.lerp(0.4, -0.4, t),
      THREE.MathUtils.lerp(0.22, 0.18, t),
      0
    );
  } else {
    const t = THREE.MathUtils.smoothstep(progress, 0.72, 0.95);
    setDeviceFocus('both');

    if (!state.manualExplode) {
      state.targetExplode = THREE.MathUtils.lerp(0.92, 0.8, t);
    }

    state.laptopPos.set(
      THREE.MathUtils.lerp(-11.0, -1.35, t),
      THREE.MathUtils.lerp(-0.8, -0.22, t),
      THREE.MathUtils.lerp(-3.0, 0.0, t)
    );
    state.laptopRot.set(0.16, -0.28, 0);
    state.laptopScale = THREE.MathUtils.lerp(0.12, 0.88, t);

    state.phonePos.set(
      THREE.MathUtils.lerp(isCompact ? 0.0 : -1.15, 2.2, t),
      THREE.MathUtils.lerp(0.25, 0.2, t),
      THREE.MathUtils.lerp(0.3, 0.45, t)
    );
    state.phoneRot.set(0.08, -0.68, 0);
    state.phoneScale = THREE.MathUtils.lerp(1.15, 1.0, t);

    state.camPos.set(
      THREE.MathUtils.lerp(-0.3, 0.0, t),
      THREE.MathUtils.lerp(0.95, 1.85, t),
      THREE.MathUtils.lerp(7.0, 9.2, t) * zBoost
    );
    state.camLook.set(
      THREE.MathUtils.lerp(-0.4, 0.15, t),
      THREE.MathUtils.lerp(0.18, 0.12, t),
      0
    );
  }

  if (!state.manualExplode) {
    const pct = Math.round(state.targetExplode * 100);
    explodeSlider.value = String(pct);
    explodePct.textContent = `${pct}%`;
  }
}

// ============================================================================
// 6. PROJECT 3D HOTSPOTS & MAGNIFIER RETICLE TO 2D OVERLAY
// ============================================================================
const tempVec = new THREE.Vector3();
const worldAnchorPos = new THREE.Vector3();

function updateHotspotsAndReticle() {
  const shouldShowAny = state.showPins && state.currentExplode > 0.35;

  allHotspots.forEach((h) => {
    const el = hotspotEls.get(h.id);
    const deviceVisible =
      (h.device === 'laptop' && laptop.root.scale.x > 0.5) ||
      (h.device === 'phone' && phone.root.scale.x > 0.5);

    const isMagnifiedTarget = state.activeHotspot && state.activeHotspot.id === h.id;
    const allowedInFocus =
      !state.activeHotspot &&
      (state.deviceFocus === h.device ||
        (state.deviceFocus === 'both' &&
          (h.id === 'l-soc' || h.id === 'l-thermal' || h.id === 'p-cam' || h.id === 'p-coil')));

    // Hide distracting pins while magnified (reticle shows the active one)
    if (!shouldShowAny || !deviceVisible || (!allowedInFocus && !isMagnifiedTarget) || state.activeHotspot) {
      el.classList.remove('visible');
      return;
    }

    h.anchor.getWorldPosition(tempVec);
    tempVec.project(camera);

    if (tempVec.z > 1) {
      el.classList.remove('visible');
      return;
    }

    const x = (tempVec.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-tempVec.y * 0.5 + 0.5) * window.innerHeight;

    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.classList.add('visible');
  });

  // Update Optical Magnifier Reticle position locked to inspected 3D component
  if (state.activeHotspot) {
    state.activeHotspot.anchor.getWorldPosition(tempVec);
    tempVec.project(camera);
    const rx = (tempVec.x * 0.5 + 0.5) * window.innerWidth;
    const ry = (-tempVec.y * 0.5 + 0.5) * window.innerHeight;
    magnifierReticle.style.left = `${rx}px`;
    magnifierReticle.style.top = `${ry}px`;
  }
}

// ============================================================================
// 7. MAIN RENDER LOOP
// ============================================================================
const clock = new THREE.Clock();

function tick() {
  requestAnimationFrame(tick);

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  updateStoryTargets();

  // Smooth explode interpolation
  state.currentExplode = THREE.MathUtils.lerp(
    state.currentExplode,
    state.targetExplode,
    1 - Math.exp(-dt * 7.5)
  );
  laptop.setExplode(state.currentExplode);
  phone.setExplode(state.currentExplode);

  // Spin cooling fans inside JamzBook Pro
  laptop.animate(dt);

  const floatY = state.activeHotspot ? 0 : Math.sin(elapsed * 1.4) * 0.055;
  const parallaxFactor = state.userDragged || state.activeHotspot ? 0 : 1;
  const lerpAlpha = 1 - Math.exp(-dt * 6);

  laptop.root.position.lerp(
    tempVec.set(state.laptopPos.x, state.laptopPos.y + floatY, state.laptopPos.z),
    lerpAlpha
  );
  laptop.root.rotation.x = THREE.MathUtils.lerp(
    laptop.root.rotation.x,
    state.laptopRot.x + state.pointerY * 0.05 * parallaxFactor,
    lerpAlpha
  );
  laptop.root.rotation.y = THREE.MathUtils.lerp(
    laptop.root.rotation.y,
    state.laptopRot.y + state.pointerX * 0.1 * parallaxFactor,
    lerpAlpha
  );
  const ls = THREE.MathUtils.lerp(laptop.root.scale.x, state.laptopScale, lerpAlpha);
  laptop.root.scale.setScalar(ls);

  phone.root.position.lerp(
    tempVec.set(state.phonePos.x, state.phonePos.y - floatY * 0.9, state.phonePos.z),
    lerpAlpha
  );
  phone.root.rotation.x = THREE.MathUtils.lerp(
    phone.root.rotation.x,
    state.phoneRot.x + state.pointerY * 0.06 * parallaxFactor,
    lerpAlpha
  );
  phone.root.rotation.y = THREE.MathUtils.lerp(
    phone.root.rotation.y,
    state.phoneRot.y + state.pointerX * 0.12 * parallaxFactor,
    lerpAlpha
  );
  const ps = THREE.MathUtils.lerp(phone.root.scale.x, state.phoneScale, lerpAlpha);
  phone.root.scale.setScalar(ps);

  // Camera Choreography: Magnifier Zoom vs Always-On Free Drag vs Storytelling
  if (state.activeHotspot) {
    state.activeHotspot.anchor.getWorldPosition(worldAnchorPos);
    const [ox, oy, oz] = state.activeHotspot.zoomOffset;
    // Offset slightly right in lookAt so magnified part frames cleanly to the left of the right-hand detail panel
    state.magnifierLookTarget.set(worldAnchorPos.x + 0.42, worldAnchorPos.y, worldAnchorPos.z);
    state.magnifierCamTarget.set(worldAnchorPos.x + ox, worldAnchorPos.y + oy, worldAnchorPos.z + oz);

    if (!state.userDragged) {
      camera.position.lerp(state.magnifierCamTarget, 1 - Math.exp(-dt * 5.5));
    }
    controls.target.lerp(state.magnifierLookTarget, 1 - Math.exp(-dt * 7));
    controls.update();
  } else if (state.userDragged || state.zoomMode) {
    controls.target.lerp(state.camLook, lerpAlpha);
    controls.update();
  } else {
    camera.position.lerp(state.camPos, lerpAlpha);
    controls.target.lerp(state.camLook, lerpAlpha);
    controls.update();
  }

  particles.rotation.y = elapsed * 0.025;

  renderer.render(scene, camera);
  updateHotspotsAndReticle();
}

tick();
