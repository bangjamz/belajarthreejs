import * as THREE from 'three';

/**
 * Generates a high-DPI Retina Laptop OS Screen texture
 */
export function createLaptopScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');

  // Deep aurora wallpaper gradient
  const bg = ctx.createLinearGradient(0, 0, 1280, 800);
  bg.addColorStop(0, '#070b19');
  bg.addColorStop(0.45, '#0f172a');
  bg.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);

  // Luminous abstract waves
  const drawGlow = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  drawGlow(360, 320, 420, 'rgba(56, 189, 248, 0.42)');
  drawGlow(900, 460, 460, 'rgba(139, 92, 246, 0.38)');
  drawGlow(660, 180, 300, 'rgba(249, 115, 22, 0.22)');

  // Flowing wave ribbons
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 460 + i * 26);
    ctx.bezierCurveTo(
      340,
      260 + i * 32,
      820,
      620 - i * 24,
      1280,
      360 + i * 22
    );
    ctx.strokeStyle = `rgba(147, 197, 253, ${0.18 - i * 0.022})`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Top macOS-like sleek menu bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
  ctx.fillRect(0, 0, 1280, 36);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 15px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('◆  JamzOS   Studio   Display   Neural   Sync', 24, 23);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('100%  ⚡   Wi-Fi 7   14:08', 1070, 23);

  // Floating glassmorphic workspace card
  const roundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };

  ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  roundRect(110, 105, 670, 470, 22);
  ctx.fill();
  ctx.stroke();

  // Window traffic lights
  ['#ef4444', '#f59e0b', '#22c55e'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(140 + i * 22, 134, 6.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 14px monospace';
  ctx.fillText('JAMZ STUDIO — NEURAL BENCHMARK', 220, 139);

  // 3D wireframe sphere graphic inside window
  ctx.save();
  ctx.translate(445, 345);
  for (let r = 40; r <= 140; r += 25) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.45, 0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.45, r, 0.3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Telemetry side card
  ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  roundRect(820, 105, 350, 220, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 13px monospace';
  ctx.fillText('M4 NEURAL SILICON', 850, 146);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 44px -apple-system, sans-serif';
  ctx.fillText('42 TOPS', 850, 206);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 16px -apple-system, sans-serif';
  ctx.fillText('3nm Architecture • 16-Core GPU', 850, 242);

  // Performance bar graph
  for (let i = 0; i < 12; i++) {
    const h = 22 + Math.sin(i * 0.7) * 16 + i * 2.5;
    ctx.fillStyle = i > 8 ? '#38bdf8' : 'rgba(148, 163, 184, 0.35)';
    roundRect(850 + i * 24, 300 - h, 14, h, 4);
    ctx.fill();
  }

  // Secondary card (Thermal & Battery)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  roundRect(820, 355, 350, 220, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a78bfa';
  ctx.font = '600 13px monospace';
  ctx.fillText('VAPOR CHAMBER COOLING', 850, 396);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 38px -apple-system, sans-serif';
  ctx.fillText('34°C', 850, 452);
  ctx.fillStyle = '#34d399';
  ctx.font = '500 15px -apple-system, sans-serif';
  ctx.fillText('● Whisper Quiet • 24h Battery', 850, 492);

  // Bottom floating Dock
  ctx.fillStyle = 'rgba(30, 41, 59, 0.75)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  roundRect(380, 712, 520, 64, 20);
  ctx.fill();
  ctx.stroke();

  const dockColors = ['#38bdf8', '#818cf8', '#f472b6', '#34d399', '#fb923c', '#facc15', '#c084fc'];
  dockColors.forEach((col, i) => {
    ctx.fillStyle = col;
    roundRect(412 + i * 68, 724, 42, 42, 11);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a high-DPI Smartphone OLED Screen texture
 */
export function createPhoneScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 1360;
  const ctx = canvas.getContext('2d');

  // Deep obsidian + cyan/violet aurora wallpaper
  const bg = ctx.createLinearGradient(0, 0, 640, 1360);
  bg.addColorStop(0, '#050814');
  bg.addColorStop(0.5, '#111834');
  bg.addColorStop(1, '#1e1038');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 1360);

  const glow = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  glow(320, 540, 380, 'rgba(56, 189, 248, 0.5)');
  glow(450, 880, 360, 'rgba(168, 85, 247, 0.45)');
  glow(180, 960, 260, 'rgba(249, 115, 22, 0.28)');

  // Luminous ring motif
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(320, 680, 190, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(320, 680, 140, 0, Math.PI * 2);
  ctx.stroke();

  // Dynamic Island pill
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.roundRect(228, 36, 184, 48, 24);
  ctx.fill();

  // Status bar
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 22px -apple-system, sans-serif';
  ctx.fillText('14:08', 48, 68);
  ctx.fillText('5G  100%', 495, 68);

  // Lock screen giant clock
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(248, 250, 252, 0.95)';
  ctx.font = '700 132px -apple-system, sans-serif';
  ctx.fillText('14:08', 320, 285);

  ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
  ctx.font = '500 28px -apple-system, sans-serif';
  ctx.fillText('JAMZPHONE X  •  PRO', 320, 342);

  // Glassmorphic widgets
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(46, 930, 548, 148, 30);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 18px monospace';
  ctx.fillText('JAMZ ECOSYSTEM SYNC', 78, 976);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 28px -apple-system, sans-serif';
  ctx.fillText('Connected to JamzBook Pro', 78, 1020);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 20px -apple-system, sans-serif';
  ctx.fillText('Ultra-Wideband Handoff Active', 78, 1054);

  // Bottom action pills + home bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.beginPath();
  ctx.arc(110, 1210, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(530, 1210, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.roundRect(210, 1316, 220, 10, 5);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a realistic high-density Dark PCB Motherboard texture
 */
export function createPCBTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep matte obsidian-emerald PCB substrate
  ctx.fillStyle = '#091512';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle circuit grid
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Gold & copper precision traces
  for (let i = 0; i < 90; i++) {
    const x1 = Math.floor(Math.random() * 32) * 16;
    const y1 = Math.floor(Math.random() * 32) * 16;
    const len = (2 + Math.floor(Math.random() * 8)) * 16;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(251, 191, 36, 0.55)' : 'rgba(52, 211, 153, 0.4)';
    ctx.lineWidth = i % 4 === 0 ? 2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    if (i % 2 === 0) {
      ctx.lineTo(x1 + len, y1);
      ctx.lineTo(x1 + len + 16, y1 + 16);
    } else {
      ctx.lineTo(x1, y1 + len);
      ctx.lineTo(x1 + 16, y1 + len + 16);
    }
    ctx.stroke();

    // Gold via pads
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(x1, y1, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Micro SMD resistors / capacitors
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * 480 + 16;
    const y = Math.random() * 480 + 16;
    ctx.fillStyle = i % 2 === 0 ? '#1e293b' : '#b45309';
    ctx.fillRect(x, y, 8, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
