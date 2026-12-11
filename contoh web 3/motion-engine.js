/**
 * ============================================================================
 *  "COMPILING THE FUTURE" — 15-SECOND MOTION GRAPHICS ENGINE (1920x1080 @ 30fps)
 *  Subject: "AYO KULIAH INFORMATIKA DI UNIVERSITAS INSAN MAHARDIKA"
 *  Architecture: 100% Pure Procedural Code-Drawn Canvas 2D + Custom 3D Rig
 *                + Optical Prism Real-Time Rewind + Anamorphic Post-FX
 * ============================================================================
 */

(function (global) {
  'use strict';

  const W = 1920;
  const H = 1080;
  const FPS = 30;
  const DURATION = 15.0;
  const TOTAL_FRAMES = 450;

  // ==================== COLOR SYSTEM ====================
  const C = {
    obsidian: '#07080C',
    obsidianDeep: '#040508',
    chalk: '#F4F1EA',
    chalkSoft: '#E6E1D6',
    cobalt: '#1E4BFF',
    cobaltDeep: '#0E2499',
    cyan: '#00F0D4',
    gold: '#FFB830',
    amber: '#FF7A26',
    vermilion: '#FF3B30',
    ink: '#0A0B10',
    mutedDark: 'rgba(244, 241, 234, 0.45)',
    mutedLight: 'rgba(10, 11, 16, 0.45)',
  };

  // ==================== FONT FAMILIES ====================
  // Loaded via @font-face in index.html / render server, with crisp OS fallbacks
  const F = {
    ultra: '"Gotham Ultra", "Gotham Black", "Barlow Black", "Arial Black", sans-serif',
    black: '"Gotham Black", "Gotham Ultra", "Inter Black", "Arial Black", sans-serif',
    bold: '"Gotham Bold", "Barlow Bold", "Avenir Next", "Helvetica Neue", sans-serif',
    light: '"Gotham Light", "Gotham Book", "Helvetica Neue", sans-serif',
    cond: '"GothamCond Ultra", "GothamCond Bold", "DIN Condensed", "Arial Narrow", sans-serif',
    mono: '"Syne Mono", "Menlo", "Monaco", monospace',
  };

  // ==================== MATH & EASING LIBRARY ====================
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
  const smoothstep = (t) => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  const ease = {
    expoOut: (t) => {
      const x = clamp(t);
      return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
    },
    expoIn: (t) => {
      const x = clamp(t);
      return x <= 0 ? 0 : Math.pow(2, 10 * (x - 1));
    },
    expoInOut: (t) => {
      const x = clamp(t);
      if (x === 0 || x === 1) return x;
      return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
    },
    quartOut: (t) => 1 - Math.pow(1 - clamp(t), 4),
    quartIn: (t) => Math.pow(clamp(t), 4),
    quintOut: (t) => 1 - Math.pow(1 - clamp(t), 5),
    cubicInOut: (t) => {
      const x = clamp(t);
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    },
    backOut: (t, s = 1.65) => {
      const x = clamp(t) - 1;
      return 1 + (s + 1) * x * x * x + s * x * x;
    },
    spring: (t, damp = 7.5, freq = 18.0) => {
      const x = clamp(t);
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      return 1 - Math.exp(-damp * x) * Math.cos(freq * x);
    },
  };

  // Deterministic PRNG (Mulberry32)
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Impulse decay helper for camera shake / chromatic aberration
  function impactDecay(t, hitTime, decayRate = 11.0) {
    if (t < hitTime) return 0;
    const dt = t - hitTime;
    if (dt > 0.6) return 0;
    return Math.exp(-dt * decayRate);
  }

  // ==================== 3D GEOMETRY RIG ====================
  function rot3D(p, rx, ry, rz) {
    let [x, y, z] = p;
    // Rotate X
    const cx = Math.cos(rx), sx = Math.sin(rx);
    let y1 = y * cx - z * sx;
    let z1 = y * sx + z * cx;
    y = y1; z = z1;
    // Rotate Y
    const cy = Math.cos(ry), sy = Math.sin(ry);
    let x2 = x * cy + z * sy;
    let z2 = -x * sy + z * cy;
    x = x2; z = z2;
    // Rotate Z
    const cz = Math.cos(rz), sz = Math.sin(rz);
    let x3 = x * cz - y * sz;
    let y3 = x * sz + y * cz;
    return [x3, y3, z];
  }

  function project3D(p, fov = 900, camZ = 5.0, cx = W / 2, cy = H / 2) {
    const z = p[2] + camZ;
    if (z <= 0.08) return null;
    const scale = fov / z;
    return {
      x: cx + p[0] * scale,
      y: cy - p[1] * scale,
      z: z,
      s: scale,
    };
  }

  // Precomputed Icosahedron (12 verts, 30 edges)
  const PHI = (1 + Math.sqrt(5)) / 2;
  const ICO_VERTS = [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
  ].map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  });
  const ICO_EDGES = [];
  for (let i = 0; i < ICO_VERTS.length; i++) {
    for (let j = i + 1; j < ICO_VERTS.length; j++) {
      const d = Math.hypot(
        ICO_VERTS[i][0] - ICO_VERTS[j][0],
        ICO_VERTS[i][1] - ICO_VERTS[j][1],
        ICO_VERTS[i][2] - ICO_VERTS[j][2]
      );
      if (d < 1.15) ICO_EDGES.push([i, j]);
    }
  }

  // Precomputed Cube (8 verts, 12 edges)
  const CUBE_VERTS = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  ];
  const CUBE_EDGES = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  // Deterministic floating data particles
  const PARTICLES = (() => {
    const r = mulberry32(88421);
    return Array.from({ length: 140 }, () => ({
      x: (r() - 0.5) * 2.4,
      y: (r() - 0.5) * 1.6,
      z: r() * 4.5 + 0.5,
      size: 1.2 + r() * 3.0,
      speed: 0.3 + r() * 0.9,
      phase: r() * Math.PI * 2,
      kind: r(),
    }));
  })();

  // Hyperspace radial streaks for Act 3 Portal Dive
  const PORTAL_STREAKS = (() => {
    const r = mulberry32(44192);
    return Array.from({ length: 110 }, () => ({
      angle: r() * Math.PI * 2,
      radius: 0.14 + r() * 1.15,
      z0: r() * 1.0,
      speed: 0.9 + r() * 1.8,
      hue: r() < 0.55 ? C.cyan : r() < 0.85 ? C.cobalt : C.chalk,
      width: 1.5 + r() * 3.2,
    }));
  })();

  // ==================== TYPOGRAPHY HELPERS ====================
  function drawTrackedText(ctx, text, x, y, tracking = 0, align = 'center') {
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    let curX = align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x;
    ctx.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], curX, y);
      curX += widths[i] + tracking;
    }
    return totalW;
  }

  function strokeTrackedText(ctx, text, x, y, tracking = 0, align = 'center') {
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    let curX = align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x;
    ctx.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) {
      ctx.strokeText(chars[i], curX, y);
      curX += widths[i] + tracking;
    }
    return totalW;
  }

  function measureTrackedWidth(ctx, text, tracking = 0) {
    const chars = Array.from(text);
    let w = 0;
    for (let i = 0; i < chars.length; i++) {
      w += ctx.measureText(chars[i]).width + (i < chars.length - 1 ? tracking : 0);
    }
    return w;
  }

  // Draws staggered per-character rise from a razor-clean clip mask
  function drawClippedKineticWord(ctx, text, cx, cy, fontSize, fontFamily, color, prog, opts = {}) {
    const {
      tracking = 0,
      stagger = 0.06,
      rise = fontSize * 1.15,
      fromTop = false,
      strokeOnly = false,
      strokeWidth = 3,
      skewX = 0,
      scaleY = 1,
    } = opts;
    ctx.save();
    ctx.font = `${fontSize}px ${fontFamily}`;
    ctx.textBaseline = 'middle';
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);

    // Clip band tightly around final letter box
    const clipTop = cy - fontSize * 0.62;
    const clipH = fontSize * 1.24;
    ctx.beginPath();
    ctx.rect(cx - totalW / 2 - 60, clipTop, totalW + 120, clipH);
    ctx.clip();

    let curX = cx - totalW / 2;
    ctx.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) {
      const localP = clamp((prog - i * stagger) / Math.max(0.18, 1 - stagger * (chars.length - 1)));
      const e = ease.backOut(localP, 1.35);
      const offsetY = (1 - e) * (fromTop ? -rise : rise);
      const alpha = clamp(localP * 3.5);
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.translate(curX + widths[i] * 0.5, cy + offsetY);
      if (skewX !== 0 || scaleY !== 1) {
        ctx.transform(1, 0, skewX * (1 - e), lerp(scaleY, 1, e), 0, 0);
      }
      if (strokeOnly) {
        ctx.strokeStyle = color;
        ctx.lineWidth = strokeWidth;
        ctx.strokeText(chars[i], -widths[i] * 0.5, 0);
      } else {
        ctx.fillStyle = color;
        ctx.fillText(chars[i], -widths[i] * 0.5, 0);
      }
      ctx.restore();
      curX += widths[i] + tracking;
    }
    ctx.restore();
  }

  // Architectural precision grid background
  function drawSwissGrid(ctx, color, alpha = 0.08, step = 120, offsetX = 0, offsetY = 0) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const ox = ((offsetX % step) + step) % step;
    const oy = ((offsetY % step) + step) % step;
    for (let x = ox; x <= W; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H);
    }
    for (let y = oy; y <= H; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawCrosshair(ctx, x, y, size, color, alpha = 0.6, lw = 1.5) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x + size, y);
    ctx.moveTo(x, y - size);
    ctx.lineTo(x, y + size);
    ctx.stroke();
    ctx.restore();
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // ==================== ACT 0: IGNITION (0.00s - 0.50s) ====================
  function drawAct0(ctx, t) {
    ctx.fillStyle = C.obsidianDeep;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial wake glow
    const wake = ease.expoOut(invLerp(0.12, 0.50, t));
    const g = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 760 * wake + 20);
    g.addColorStop(0, `rgba(0, 240, 212, ${0.14 * wake})`);
    g.addColorStop(0.5, `rgba(30, 75, 255, ${0.08 * wake})`);
    g.addColorStop(1, 'rgba(7, 8, 12, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Expanding precision grid
    drawSwissGrid(ctx, C.chalk, 0.06 * wake, 120);

    // Phase 0A: Terminal cursor flash (0.00 - 0.24s)
    if (t < 0.25) {
      const blink = t < 0.09 || (t > 0.13 && t < 0.25) ? 1 : 0.15;
      const h = lerp(18, 96, ease.expoOut(invLerp(0.0, 0.16, t)));
      ctx.save();
      ctx.fillStyle = C.cyan;
      ctx.globalAlpha = blink;
      ctx.fillRect(W / 2 - 4, H / 2 - h / 2, 8, h);
      ctx.restore();
    }

    // Phase 0B: Horizontal luminous blade slices screen open (0.20 - 0.50s)
    if (t >= 0.18) {
      const p = ease.expoOut(invLerp(0.18, 0.48, t));
      const bladeW = W * p;
      const bladeH = lerp(6, 2, p);
      ctx.save();
      const bg = ctx.createLinearGradient(W / 2 - bladeW / 2, 0, W / 2 + bladeW / 2, 0);
      bg.addColorStop(0, 'rgba(0,240,212,0)');
      bg.addColorStop(0.15, C.cyan);
      bg.addColorStop(0.5, C.chalk);
      bg.addColorStop(0.85, C.cyan);
      bg.addColorStop(1, 'rgba(0,240,212,0)');
      ctx.fillStyle = bg;
      ctx.fillRect(W / 2 - bladeW / 2, H / 2 - bladeH / 2, bladeW, bladeH);

      // Expanding aperture brackets
      const brX = lerp(40, 620, p);
      ctx.strokeStyle = C.chalk;
      ctx.globalAlpha = 0.65 * p;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - brX + 24, H / 2 - 90);
      ctx.lineTo(W / 2 - brX, H / 2 - 90);
      ctx.lineTo(W / 2 - brX, H / 2 + 90);
      ctx.lineTo(W / 2 - brX + 24, H / 2 + 90);
      ctx.moveTo(W / 2 + brX - 24, H / 2 - 90);
      ctx.lineTo(W / 2 + brX, H / 2 - 90);
      ctx.lineTo(W / 2 + brX, H / 2 + 90);
      ctx.lineTo(W / 2 + brX - 24, H / 2 + 90);
      ctx.stroke();

      // Tiny boot telemetry
      ctx.font = `18px ${F.mono}`;
      ctx.fillStyle = C.cyan;
      ctx.globalAlpha = p * 0.9;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, '01 // INITIALIZING FUTURE.EXE', W / 2, H / 2 - 42, 6);
      ctx.fillStyle = C.mutedDark;
      drawTrackedText(ctx, 'UNIMA :: INFORMATIKA :: 1920x1080', W / 2, H / 2 + 42, 5);
      ctx.restore();
    }
  }

  // ==================== ACT 1: "AYO" (0.50s - 1.75s) ====================
  function drawAct1(ctx, t) {
    const lt = t - 0.50; // 0.00 -> 1.25s

    // Polarity stutter strobe at 1.50s - 1.73s (synced to 32nd-note clicks!)
    let invert = false;
    if (t >= 1.50 && t < 1.73) {
      const slot = Math.floor((t - 1.50) / 0.0625);
      invert = slot % 2 === 0;
    }

    const bgCol = invert ? C.chalk : C.obsidian;
    const fgCol = invert ? C.ink : C.chalk;
    const accentCol = invert ? C.cobalt : C.cyan;

    // Background with electric cobalt energy core
    ctx.fillStyle = bgCol;
    ctx.fillRect(0, 0, W, H);

    if (!invert) {
      const pulse = 0.7 + 0.3 * impactDecay(t, 0.50, 6) + 0.35 * impactDecay(t, 1.00, 6);
      const rg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 920);
      rg.addColorStop(0, `rgba(30, 75, 255, ${0.32 * pulse})`);
      rg.addColorStop(0.55, `rgba(0, 240, 212, ${0.08 * pulse})`);
      rg.addColorStop(1, 'rgba(7, 8, 12, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
    }

    drawSwissGrid(ctx, fgCol, invert ? 0.07 : 0.06, 120, lt * 60, 0);

    // Kinetic diagonal speed-bars slicing diagonally across background
    const barP = ease.expoOut(invLerp(0.0, 0.45, lt));
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.24);
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const y = i * 165;
      const dir = i % 2 === 0 ? 1 : -1;
      const bx = dir * lerp(-1400, 120, barP) + dir * lt * 220;
      ctx.fillStyle = i % 3 === 0 ? C.cobalt : accentCol;
      ctx.globalAlpha = invert ? 0.14 : 0.16;
      ctx.fillRect(bx - 520, y - 4, 1040, i % 2 === 0 ? 6 : 2);
    }
    ctx.restore();

    // 1.00s (lt >= 0.50): 3D Z-DEPTH TUNNEL ECHOES OF "AYO" FANNING OUT!
    const tunnelP = ease.expoOut(invLerp(0.48, 1.02, lt));
    if (tunnelP > 0.001) {
      ctx.save();
      ctx.textBaseline = 'middle';
      for (let k = 5; k >= 1; k--) {
        const zExpand = 1 + k * 0.16 * tunnelP;
        const alpha = (1 - k / 6.2) * 0.58 * tunnelP;
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.scale(zExpand, zExpand);
        ctx.font = `360px ${F.ultra}`;
        ctx.strokeStyle = k % 2 === 0 ? C.cobalt : accentCol;
        ctx.lineWidth = Math.max(1.5, 4.5 - k * 0.55);
        ctx.globalAlpha = alpha;
        strokeTrackedText(ctx, 'AYO', 0, 8, 22);
        ctx.restore();
      }
      ctx.restore();
    }

    // Main Monumental "AYO" — slams up from clip mask with bold overshoot!
    const enterP = invLerp(0.0, 0.42, lt);
    const punchScale = 1 + 0.07 * impactDecay(t, 0.50, 10) + 0.06 * impactDecay(t, 1.00, 10);
    // Whip-pan anticipation slide UP at end of Act 1 (1.62 -> 1.75s)
    const whipExit = ease.expoIn(invLerp(1.10, 1.25, lt));

    ctx.save();
    ctx.translate(W / 2, H / 2 - whipExit * H * 1.15);
    ctx.scale(punchScale, punchScale + whipExit * 0.35);

    // Subtle cobalt solid offset shadow for architectural punch
    if (!invert) {
      ctx.save();
      ctx.translate(10, 10);
      drawClippedKineticWord(ctx, 'AYO', 0, 8, 360, F.ultra, C.cobalt, enterP, {
        tracking: 22,
        stagger: 0.08,
        rise: 420,
      });
      ctx.restore();
    }

    drawClippedKineticWord(ctx, 'AYO', 0, 8, 360, F.ultra, fgCol, enterP, {
      tracking: 22,
      stagger: 0.08,
      rise: 420,
      skewX: -0.14,
      scaleY: 1.22,
    });
    ctx.restore();

    // Precision editorial pills flanking AYO
    const pillP = ease.expoOut(invLerp(0.18, 0.65, lt));
    ctx.save();
    ctx.translate(0, -whipExit * H * 1.15);
    ctx.globalAlpha = pillP;
    // Top-center kicker pill
    const pillW = 390, pillH = 44;
    drawRoundedRect(ctx, W / 2 - pillW / 2, 232 - (1 - pillP) * 30, pillW, pillH, 22);
    ctx.fillStyle = invert ? C.ink : C.cobalt;
    ctx.fill();
    ctx.font = `18px ${F.mono}`;
    ctx.fillStyle = C.chalk;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, '▶  START YOUR SEQUENCE', W / 2, 254 - (1 - pillP) * 30, 4);

    // Bottom architectural rule + micro caption
    const lineW = 860 * pillP;
    ctx.fillStyle = accentCol;
    ctx.fillRect(W / 2 - lineW / 2, 808, lineW, 3);
    ctx.font = `20px ${F.bold}`;
    ctx.fillStyle = fgCol;
    ctx.globalAlpha = pillP * 0.85;
    drawTrackedText(ctx, 'LANGKAH PERTAMA MENUJU ERA DIGITAL', W / 2, 848, 8);
    ctx.restore();
  }

  // ==================== ACT 2: "KULIAH" (1.75s - 3.25s) ====================
  function drawAct2(ctx, t) {
    const lt = t - 1.75; // 0.00 -> 1.50s

    // Whip-pan arrival from bottom (0.00 -> 0.24s)
    const whipIn = ease.expoOut(invLerp(0.0, 0.26, lt));
    const entryOffsetY = (1 - whipIn) * H * 0.65;

    // Bracket clamp compression into glowing horizontal slit (1.00 -> 1.50s, i.e., t=2.75->3.25s)
    const clampP = ease.expoOut(invLerp(1.00, 1.24, lt));
    const slitClose = ease.expoIn(invLerp(1.22, 1.48, lt));

    // Warm Swiss Gallery Chalk canvas!
    ctx.fillStyle = C.chalk;
    ctx.fillRect(0, 0, W, H);

    // Crisp architectural Swiss grid
    drawSwissGrid(ctx, C.ink, 0.08, 120, 0, entryOffsetY * 0.4);

    ctx.save();
    ctx.translate(0, entryOffsetY);

    // 3D Isometric Knowledge Cubes assembling in the background!
    const cubeP = ease.quartOut(invLerp(0.08, 0.85, lt));
    const cubePositions = [
      [-3.2, 1.4, 0.6, 0.55],
      [3.3, -1.3, 0.4, 0.62],
      [-2.8, -1.6, 1.1, 0.44],
      [2.9, 1.5, 0.9, 0.48],
      [0.0, -2.1, 1.6, 0.42],
      [0.0, 2.2, 1.5, 0.40],
    ];
    for (let idx = 0; idx < cubePositions.length; idx++) {
      const [bx, by, bz, sz] = cubePositions[idx];
      const sp = ease.backOut(clamp((cubeP - idx * 0.07) / 0.55), 1.3);
      if (sp <= 0.01) continue;
      const rx = 0.62 + lt * (0.45 + idx * 0.08);
      const ry = 0.78 + lt * (0.65 - idx * 0.06);
      const pts = CUBE_VERTS.map((v) => {
        const r = rot3D([v[0] * sz * sp, v[1] * sz * sp, v[2] * sz * sp], rx, ry, idx * 0.3);
        return project3D([r[0] + bx, r[1] + by, r[2] + bz], 820, 5.2);
      });
      ctx.save();
      ctx.strokeStyle = idx % 2 === 0 ? C.cobalt : C.ink;
      ctx.lineWidth = idx % 2 === 0 ? 2.4 : 1.6;
      ctx.globalAlpha = (idx % 2 === 0 ? 0.34 : 0.22) * sp * (1 - slitClose);
      ctx.beginPath();
      for (const [a, b] of CUBE_EDGES) {
        if (pts[a] && pts[b]) {
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // Counter-scrolling kinetic outline bands (top & bottom Swiss poster energy!)
    const scrollX = lt * 420;
    ctx.save();
    ctx.font = `170px ${F.cond}`;
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.16 * whipIn * (1 - slitClose);
    const bandText = 'KULIAH  •  BUILD  •  CREATE  •  KULIAH  •  BUILD  •  CREATE  •  ';
    ctx.textAlign = 'left';
    ctx.strokeText(bandText, -((scrollX) % 980) - 200, 210);
    ctx.strokeText(bandText, ((scrollX) % 980) - 1180, 870);
    ctx.restore();

    // Cobalt horizontal editorial ribbon behind center "KULIAH"
    const ribH = lerp(290, 240, clampP) * (1 - slitClose * 0.92);
    const ribW = lerp(W, 1340, clampP);
    ctx.save();
    ctx.fillStyle = C.cobalt;
    ctx.globalAlpha = 0.96;
    ctx.fillRect(W / 2 - ribW / 2, H / 2 - ribH / 2, ribW, ribH);
    ctx.restore();

    // Main Monumental "KULIAH" in crisp Chalk on Cobalt ribbon!
    const textP = invLerp(0.06, 0.56, lt);
    const compressX = lerp(1.0, 0.90, clampP);
    const compressY = 1 - slitClose * 0.88;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(compressX, Math.max(0.02, compressY));
    drawClippedKineticWord(ctx, 'KULIAH', 0, 8, 224, F.ultra, C.chalk, textP, {
      tracking: 18,
      stagger: 0.055,
      rise: 260,
    });
    ctx.restore();

    // Top & bottom Swiss editorial metadata
    ctx.save();
    ctx.globalAlpha = whipIn * (1 - slitClose);
    ctx.font = `18px ${F.mono}`;
    ctx.fillStyle = C.ink;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, '02 // ACADEMIC ARCHITECTURE', 340, 342, 4, 'left');
    drawTrackedText(ctx, 'S1 — TEKNIK INFORMATIKA', W - 340, 342, 4, 'right');
    drawTrackedText(ctx, 'CURRICULUM: AI • CLOUD • SYSTEMS • DESIGN', W / 2, 742, 6, 'center');
    ctx.restore();

    // Giant architectural brackets [ KULIAH ] slamming inward at 2.75s!
    if (lt >= 0.92) {
      const bSpan = lerp(890, 680, clampP);
      const bH = lerp(210, 145, clampP) * (1 - slitClose * 0.85);
      ctx.save();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 14;
      ctx.lineCap = 'square';
      ctx.beginPath();
      // Left bracket [
      ctx.moveTo(W / 2 - bSpan + 52, H / 2 - bH);
      ctx.lineTo(W / 2 - bSpan, H / 2 - bH);
      ctx.lineTo(W / 2 - bSpan, H / 2 + bH);
      ctx.lineTo(W / 2 - bSpan + 52, H / 2 + bH);
      // Right bracket ]
      ctx.moveTo(W / 2 + bSpan - 52, H / 2 - bH);
      ctx.lineTo(W / 2 + bSpan, H / 2 - bH);
      ctx.lineTo(W / 2 + bSpan, H / 2 + bH);
      ctx.lineTo(W / 2 + bSpan - 52, H / 2 + bH);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Act 2 -> Act 3 Cinematic Obsidian Shutter Compression into Glowing Cyan Slit!
    if (slitClose > 0.001) {
      const topH = (H / 2 - 4) * slitClose;
      ctx.fillStyle = C.obsidian;
      ctx.fillRect(0, 0, W, topH);
      ctx.fillRect(0, H - topH, W, topH);

      // Glowing cyan energy seam building pressure inside the closing slit
      ctx.save();
      ctx.fillStyle = C.cyan;
      ctx.globalAlpha = slitClose;
      ctx.fillRect(0, topH - 2, W, 4);
      ctx.fillRect(0, H - topH - 2, W, 4);
      ctx.restore();
    }
  }

  // ==================== ACT 3: "INFORMATIKA" (3.25s - 6.50s) ====================
  function drawAct3(ctx, t) {
    const lt = t - 3.25; // 0.00 -> 3.25s

    // Sub-phases:
    // 3A (0.00 - 0.75s | t 3.25 - 4.00s): Syllabic 5-column kinetic percussion IN-FOR-MA-TI-KA
    // 3B (0.75 - 1.25s | t 4.00 - 4.50s): Full-bleed monumental INFORMATIKA lock + glitch grid
    // 3C (1.25 - 2.50s | t 4.50 - 5.75s): 3D Geodesic Neural Tesseract + 3D Orbital Text Ring!
    // 3D (2.50 - 3.25s | t 5.75 - 6.50s): HYPERSPACE PORTAL DIVE into the glowing O-Aperture!

    ctx.fillStyle = C.obsidian;
    ctx.fillRect(0, 0, W, H);

    // Dynamic atmospheric cobalt/cyan studio lighting
    const diveP = ease.expoIn(invLerp(2.50, 3.25, lt));
    const coreP = ease.expoOut(invLerp(1.20, 1.85, lt));

    const bgGlow = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 980);
    bgGlow.addColorStop(0, `rgba(30, 75, 255, ${0.28 + 0.25 * coreP})`);
    bgGlow.addColorStop(0.45, `rgba(0, 240, 212, ${0.09 + 0.14 * coreP})`);
    bgGlow.addColorStop(1, 'rgba(7, 8, 12, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, W, H);

    // Scrolling high-tech coordinate grid
    drawSwissGrid(ctx, C.cyan, 0.065 * (1 - diveP * 0.6), 96, -lt * 45, lt * 22);

    // ---------- PHASE 3A: SYLLABIC PERCUSSION (IN - FOR - MA - TI - KA) ----------
    if (lt < 0.78) {
      const syls = [
        { label: 'IN', t0: 0.000, col: C.chalk, bg: C.cobalt },
        { label: 'FOR', t0: 0.1875, col: C.obsidian, bg: C.cyan },
        { label: 'MA', t0: 0.375, col: C.chalk, bg: '#151B2E' },
        { label: 'TI', t0: 0.5625, col: C.obsidian, bg: C.chalk },
        { label: 'KA', t0: 0.750, col: C.chalk, bg: C.cobalt },
      ];
      const colW = W / 5;
      for (let i = 0; i < syls.length; i++) {
        const s = syls[i];
        if (lt < s.t0) continue;
        const p = ease.expoOut(invLerp(s.t0, s.t0 + 0.20, lt));
        const x = i * colW;
        const fromTop = i % 2 === 0;
        const slideY = (1 - p) * (fromTop ? -H : H);

        ctx.save();
        ctx.translate(x, slideY);
        ctx.fillStyle = s.bg;
        ctx.fillRect(0, 0, colW + 1, H);

        // Crisp vertical divider
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(0, 0, 2, H);

        // Big syllable typography
        ctx.font = `154px ${F.cond}`;
        ctx.fillStyle = s.col;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, s.label, colW / 2, H / 2, 4);

        // Index tag
        ctx.font = `16px ${F.mono}`;
        ctx.globalAlpha = 0.65;
        drawTrackedText(ctx, `0${i + 1}`, colW / 2, 120, 4);
        drawTrackedText(ctx, ['BIN', 'LOG', 'ALG', 'SYS', 'AI'][i], colW / 2, H - 120, 4);
        ctx.restore();
      }
      return;
    }

    // ---------- PHASE 3B / 3C / 3D: MONUMENTAL INFORMATIKA -> 3D ENGINE -> PORTAL DIVE ----------
    const lockP = ease.expoOut(invLerp(0.75, 1.15, lt));
    const morphP = ease.cubicInOut(invLerp(1.22, 1.75, lt));

    // Floating 3D background data particles
    ctx.save();
    for (const pt of PARTICLES) {
      const zMod = ((pt.z - lt * pt.speed * (1 + diveP * 5.0)) % 4.5 + 4.5) % 4.5 + 0.35;
      const proj = project3D([pt.x * 2.2, pt.y * 2.2, zMod - 1.2], 820, 2.2);
      if (!proj) continue;
      const a = clamp(1 - zMod / 4.8) * 0.65;
      ctx.fillStyle = pt.kind < 0.5 ? C.cyan : C.chalk;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, pt.size * clamp(2.0 / zMod, 0.4, 2.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3D GEODESIC ICOSAHEDRON + NESTED TESSERACT CORE (emerges smoothly at morphP!)
    if (morphP > 0.005) {
      const camZ = lerp(5.4, 0.32, diveP); // Camera flies STRAIGHT THROUGH THE CENTER!
      const fov = lerp(960, 1250, diveP);
      const rx = lt * 0.62 + diveP * 1.4;
      const ry = lt * 0.94 + diveP * 2.2;
      const rz = lt * 0.28;
      const coreScale = lerp(0.25, 1.95, ease.backOut(morphP, 1.2)) * (1 + diveP * 1.3);

      // 1) Back half of 3D Orbital Text Ring ("INFORMATIKA • CODE • AI • SYSTEMS • ")
      draw3DOrbitalTextRing(ctx, lt, morphP, diveP, camZ, fov, 'back');

      // 2) Outer Geodesic Icosahedron (depth-sorted glowing cobalt/cyan wireframe!)
      const projIco = ICO_VERTS.map((v) => {
        const r = rot3D([v[0] * coreScale, v[1] * coreScale, v[2] * coreScale], rx, ry, rz);
        return project3D(r, fov, camZ);
      });

      const edgesWithDepth = ICO_EDGES.map(([a, b]) => {
        const pa = projIco[a], pb = projIco[b];
        if (!pa || !pb) return null;
        return { pa, pb, z: (pa.z + pb.z) * 0.5 };
      }).filter(Boolean).sort((u, v) => v.z - u.z);

      ctx.save();
      for (let i = 0; i < edgesWithDepth.length; i++) {
        const { pa, pb, z } = edgesWithDepth[i];
        const depthAlpha = clamp(1.35 - z * 0.17, 0.14, 0.95) * morphP;
        ctx.strokeStyle = z < camZ ? C.cyan : C.cobalt;
        ctx.lineWidth = clamp(6.5 / Math.max(z, 0.5), 1.0, 4.5);
        ctx.globalAlpha = depthAlpha;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();

        // Live data packet pulsing along every 3rd edge!
        if (i % 3 === 0) {
          const u = (lt * 1.7 + i * 0.27) % 1;
          const px = lerp(pa.x, pb.x, u);
          const py = lerp(pa.y, pb.y, u);
          ctx.fillStyle = C.chalk;
          ctx.globalAlpha = depthAlpha;
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Glowing vertices
      for (const p of projIco) {
        if (!p) continue;
        const rad = clamp(18 / Math.max(p.z, 0.5), 2.5, 9);
        ctx.fillStyle = p.z < camZ ? C.chalk : C.cyan;
        ctx.globalAlpha = clamp(1.4 - p.z * 0.18, 0.2, 1.0) * morphP;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3) Inner Counter-Rotating Cube Core
      const innerS = coreScale * 0.54;
      const projCube = CUBE_VERTS.map((v) => {
        const r = rot3D([v[0] * innerS, v[1] * innerS, v[2] * innerS], -rx * 1.4, -ry * 1.1, rz * 1.8);
        return project3D(r, fov, camZ);
      });
      ctx.save();
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.78 * morphP;
      ctx.beginPath();
      for (const [a, b] of CUBE_EDGES) {
        if (projCube[a] && projCube[b]) {
          ctx.moveTo(projCube[a].x, projCube[a].y);
          ctx.lineTo(projCube[b].x, projCube[b].y);
        }
      }
      ctx.stroke();
      ctx.restore();

      // 4) Central Glowing O-Aperture Ring (the exact wormhole target for the Portal Dive!)
      const ringRadius = lerp(64, 1450, ease.expoIn(invLerp(2.48, 3.24, lt))) * morphP;
      ctx.save();
      ctx.strokeStyle = C.chalk;
      ctx.lineWidth = lerp(5, 42, diveP);
      ctx.globalAlpha = clamp(morphP * 1.1);
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, Math.max(2, ringRadius), 0, Math.PI * 2);
      ctx.stroke();

      // Secondary cyan precision orbital ring with ticks
      if (diveP < 0.85) {
        ctx.strokeStyle = C.cyan;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.6 * morphP * (1 - diveP);
        ctx.setLineDash([12, 14]);
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, ringRadius * 1.42, lt * 1.2, lt * 1.2 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();

      // 5) Front half of 3D Orbital Text Ring (occludes IN FRONT of the 3D core!)
      draw3DOrbitalTextRing(ctx, lt, morphP, diveP, camZ, fov, 'front');
    }

    // Main Monumental "INFORMATIKA" Wordmark
    // Solid monumental lock at 4.00-4.50s, then transitions into sleek luminous architectural display
    // framing the 3D engine, before zooming outward past camera during Portal Dive!
    const textZoom = 1 + diveP * 3.8;
    const textAlpha = clamp(1 - diveP * 1.45);
    if (textAlpha > 0.01) {
      const punch = 1 + 0.06 * impactDecay(t, 4.00, 10);
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(textZoom * punch, textZoom * punch);

      // Architectural framing bars above & below INFORMATIKA
      const barW = 1660 * lockP;
      ctx.fillStyle = C.cyan;
      ctx.globalAlpha = 0.85 * textAlpha;
      ctx.fillRect(-barW / 2, -138 - morphP * 170, barW, 3);
      ctx.fillRect(-barW / 2, 138 + morphP * 170, barW, 3);

      // Subtle wireframe ghost behind solid text when morphing
      const splitY = morphP * 160;
      ctx.font = `182px ${F.ultra}`;
      ctx.textBaseline = 'middle';

      if (morphP > 0.02) {
        // Upper & lower kinetic echoed wireframe slices separate to unveil the 3D core!
        ctx.save();
        ctx.strokeStyle = C.cyan;
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = 0.45 * morphP * textAlpha;
        strokeTrackedText(ctx, 'INFORMATIKA', 0, -splitY, 8);
        ctx.strokeStyle = C.cobalt;
        strokeTrackedText(ctx, 'INFORMATIKA', 0, splitY, 8);
        ctx.restore();
      }

      // Silky feathered elliptical dark scrim behind center word (ZERO hard rect edges!)
      ctx.save();
      ctx.scale(2.8, 0.55);
      const softScrim = ctx.createRadialGradient(0, 0, 20, 0, 0, 340);
      softScrim.addColorStop(0, `rgba(7, 8, 12, ${0.68 * textAlpha})`);
      softScrim.addColorStop(0.65, `rgba(7, 8, 12, ${0.32 * textAlpha})`);
      softScrim.addColorStop(1, 'rgba(7, 8, 12, 0)');
      ctx.fillStyle = softScrim;
      ctx.fillRect(-360, -360, 720, 720);
      ctx.restore();

      // Hero crisp Chalk wordmark
      ctx.globalAlpha = textAlpha * lerp(1.0, 0.96, morphP);
      ctx.fillStyle = C.chalk;
      drawTrackedText(ctx, 'INFORMATIKA', 0, 6, 8);

      // Highlight the letterforms glow right before portal dive!
      if (lt > 2.10) {
        const glowP = invLerp(2.10, 2.70, lt);
        ctx.strokeStyle = C.cyan;
        ctx.lineWidth = 3 + glowP * 4;
        ctx.globalAlpha = glowP * textAlpha;
        strokeTrackedText(ctx, 'INFORMATIKA', 0, 6, 8);
      }

      // Micro tech metadata bar cleanly positioned outside the 3D orbital ring
      ctx.font = `18px ${F.mono}`;
      ctx.fillStyle = C.cyan;
      ctx.globalAlpha = lockP * textAlpha * 0.92;
      drawTrackedText(ctx, 'ALGORITHMS  //  AI  //  SOFTWARE ENGINEERING  //  CYBERNETICS', 0, -172 - morphP * 172, 5);
      ctx.fillStyle = C.chalk;
      ctx.globalAlpha = lockP * textAlpha * 0.65;
      drawTrackedText(ctx, '03 :: CORE DISCIPLINE :: COMPUTATIONAL INTELLIGENCE', 0, 174 + morphP * 172, 5);
      ctx.restore();
    }

    // ---------- PHASE 3D: HYPERSPACE STREAKS & CHALK PORTAL FLASH (5.75s -> 6.50s) ----------
    if (lt >= 2.45) {
      const sp = invLerp(2.45, 3.25, lt);
      ctx.save();
      for (const s of PORTAL_STREAKS) {
        const z = ((s.z0 - sp * s.speed * 1.9) % 1 + 1) % 1;
        const rInner = (0.08 + (1 - z) * 0.55) * 900 * (0.4 + sp * 1.4);
        const rOuter = rInner + (1 - z) * 260 * sp;
        const x1 = W / 2 + Math.cos(s.angle) * rInner;
        const y1 = H / 2 + Math.sin(s.angle) * rInner;
        const x2 = W / 2 + Math.cos(s.angle) * rOuter;
        const y2 = H / 2 + Math.sin(s.angle) * rOuter;
        ctx.strokeStyle = s.hue;
        ctx.lineWidth = s.width * (0.5 + sp);
        ctx.globalAlpha = clamp((1 - z) * sp * 1.2, 0, 0.9);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();

      // Blinding Swiss Chalk Portal Expansion from center O-aperture!
      const portalBloom = ease.expoIn(invLerp(2.86, 3.24, lt));
      if (portalBloom > 0.001) {
        ctx.save();
        ctx.fillStyle = C.chalk;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, portalBloom * 1450, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function draw3DOrbitalTextRing(ctx, lt, morphP, diveP, camZ, fov, half) {
    const ringStr = 'INFORMATIKA • CODE • AI • LOGIC • SYSTEMS • FUTURE • ';
    const chars = Array.from(ringStr);
    const radius = 2.65 * (1 + diveP * 0.8);
    const tiltX = 0.42;
    const tiltZ = -0.18;
    const spin = lt * 0.85;

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    for (let i = 0; i < chars.length; i++) {
      const a = (i / chars.length) * Math.PI * 2 + spin;
      const p0 = [Math.cos(a) * radius, 0, Math.sin(a) * radius];
      const pr = rot3D(p0, tiltX, 0, tiltZ);
      const isFront = pr[2] < 0;
      if ((half === 'front' && !isFront) || (half === 'back' && isFront)) continue;

      const proj = project3D(pr, fov, camZ);
      if (!proj) continue;
      const fSize = clamp(proj.s * 0.19, 10, 62);
      const alpha = clamp(isFront ? 0.92 : 0.28) * morphP * (1 - diveP * 0.9);
      ctx.font = `${fSize.toFixed(1)}px ${F.mono}`;
      ctx.fillStyle = isFront ? C.cyan : C.cobalt;
      ctx.globalAlpha = alpha;
      ctx.fillText(chars[i], proj.x, proj.y);
    }
    ctx.restore();
  }

  // ==================== ACT 4: "DI" (6.50s - 7.25s) ====================
  function drawAct4(ctx, t) {
    const lt = t - 6.50; // 0.00 -> 0.75s
    const snapP = ease.backOut(invLerp(0.0, 0.24, lt), 1.5);
    const splitP = ease.expoIn(invLerp(0.48, 0.75, lt));

    // Underlying preview of Act 5 Cobalt revealed as blast doors split open!
    if (splitP > 0.001) {
      ctx.fillStyle = C.cobalt;
      ctx.fillRect(0, 0, W, H);
      drawSwissGrid(ctx, C.chalk, 0.1, 120);
    }

    // Left & Right Blast Door Panels in Swiss Chalk
    const gap = splitP * (W * 0.56);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.beginPath();
      if (side === -1) {
        ctx.rect(0, 0, W / 2 - gap, H);
      } else {
        ctx.rect(W / 2 + gap, 0, W / 2 - gap, H);
      }
      ctx.clip();

      ctx.translate(side * -gap, 0);
      ctx.fillStyle = C.chalk;
      ctx.fillRect(0, 0, W, H);
      drawSwissGrid(ctx, C.ink, 0.075, 120);

      // Precision rotating compass crosshair ring around "DI"
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(lt * 0.95);
      ctx.strokeStyle = C.cobalt;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.85 * snapP;
      ctx.setLineDash([28, 16]);
      ctx.beginPath();
      ctx.arc(0, 0, 290 * snapP, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner solid technical ring
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.35 * snapP;
      ctx.beginPath();
      ctx.arc(0, 0, 340 * snapP, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Monumental Brutalist "DI" dead-center!
      ctx.save();
      ctx.translate(W / 2, H / 2);
      const s = lerp(1.55, 1.0, ease.expoOut(invLerp(0, 0.24, lt)));
      ctx.scale(s, s);
      ctx.font = `360px ${F.ultra}`;
      ctx.fillStyle = C.ink;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, 'DI', 0, 12, 16);
      ctx.restore();

      // Bold Cobalt Destination Pill Badge (generously clear of r=340 compass ring!)
      const pillW = 360, pillH = 48;
      drawRoundedRect(ctx, W / 2 - pillW / 2, 128, pillW, pillH, 24);
      ctx.fillStyle = C.cobalt;
      ctx.fill();
      ctx.font = `18px ${F.mono}`;
      ctx.fillStyle = C.chalk;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, '04 // DESTINATION', W / 2, 152, 5);

      // Bottom coordinate micro-label cleanly clear of outer ring
      ctx.fillStyle = C.ink;
      ctx.globalAlpha = 0.68;
      drawTrackedText(ctx, 'LOC :: CAMPUS OF EXCELLENCE', W / 2, 932, 6);

      // Blast door seam metallic edge
      if (splitP > 0.001) {
        ctx.fillStyle = C.ink;
        ctx.globalAlpha = 1;
        ctx.fillRect(W / 2 - 4, 0, 8, H);
      }
      ctx.restore();
    }
  }

  // ==================== ACT 5: "UNIVERSITAS / INSAN / MAHARDIKA" (7.25s - 9.25s) ====================
  function drawAct5(ctx, t, glintCanvas) {
    // 5A: 7.25 -> 7.90s : UNIVERSITAS (Deep Electric Cobalt + Architectural Colonnade)
    if (t < 7.90) {
      const lt = t - 7.25; // 0.00 -> 0.65s
      const p = ease.expoOut(invLerp(0.0, 0.30, lt));
      const exitP = ease.expoIn(invLerp(0.52, 0.65, lt));

      ctx.fillStyle = C.cobalt;
      ctx.fillRect(0, 0, W, H);

      // Perspective architectural colonnade pillars sweeping into center
      ctx.save();
      for (let i = -5; i <= 5; i++) {
        if (i === 0) continue;
        const x = W / 2 + i * lerp(220, 165, p);
        const pw = Math.abs(i) * 14 + 10;
        ctx.fillStyle = C.cobaltDeep;
        ctx.globalAlpha = 0.38;
        ctx.fillRect(x - pw / 2, 0, pw, H);
      }
      ctx.restore();
      drawSwissGrid(ctx, C.chalk, 0.09, 120);

      // Giant Condensed Architectural "UNIVERSITAS"
      const punch = 1 + 0.06 * impactDecay(t, 7.25, 11);
      ctx.save();
      ctx.translate(W / 2, H / 2 - exitP * 90);
      ctx.scale(punch, punch);
      // Giant centered subtle watermark behind
      ctx.font = `440px ${F.cond}`;
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = C.chalk;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.14;
      strokeTrackedText(ctx, 'UNIVERSITAS', 0, 14, 18);

      // Crisp hero lock
      ctx.globalAlpha = 1;
      drawClippedKineticWord(ctx, 'UNIVERSITAS', 0, 12, 232, F.cond, C.chalk, invLerp(0.0, 0.32, lt), {
        tracking: 16,
        stagger: 0.032,
        rise: 280,
      });

      // Top & bottom architectural gold rules
      const rw = 1480 * p;
      ctx.fillStyle = C.gold;
      ctx.fillRect(-rw / 2, -168, rw, 5);
      ctx.fillRect(-rw / 2, 168, rw, 5);

      ctx.font = `20px ${F.mono}`;
      ctx.fillStyle = C.chalk;
      ctx.globalAlpha = 0.9 * p;
      drawTrackedText(ctx, '05.A // HIGHER EDUCATION INSTITUTION', 0, -206, 6);
      drawTrackedText(ctx, 'INNOVATION  •  KNOWLEDGE  •  INTEGRITY', 0, 210, 6);
      ctx.restore();
      return;
    }

    // 5B: 7.90 -> 8.55s : INSAN (Obsidian + Warm Mahardika Gold Human Pulse Rings!)
    if (t < 8.55) {
      const lt = t - 7.90; // 0.00 -> 0.65s
      const p = ease.expoOut(invLerp(0.0, 0.32, lt));

      ctx.fillStyle = C.obsidian;
      ctx.fillRect(0, 0, W, H);

      // Warm luminous human-intellect aura
      const ag = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 820);
      ag.addColorStop(0, 'rgba(255, 184, 48, 0.32)');
      ag.addColorStop(0.5, 'rgba(255, 122, 38, 0.12)');
      ag.addColorStop(1, 'rgba(7, 8, 12, 0)');
      ctx.fillStyle = ag;
      ctx.fillRect(0, 0, W, H);

      // Radiating concentric golden human-pulse rings
      ctx.save();
      for (let k = 0; k < 6; k++) {
        const rr = (120 + k * 145 + lt * 320) % 980;
        const a = (1 - rr / 980) * 0.45 * p;
        ctx.strokeStyle = k % 2 === 0 ? C.gold : C.amber;
        ctx.lineWidth = k % 2 === 0 ? 2.5 : 1.2;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      const punch = 1 + 0.07 * impactDecay(t, 7.90, 10);
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(punch, punch);

      // Soft gold outline echo behind
      ctx.font = `310px ${F.ultra}`;
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.35 * p;
      strokeTrackedText(ctx, 'INSAN', 0, 10, 26 + (1 - p) * 60);

      // Solid luminous Chalk word
      ctx.globalAlpha = 1;
      drawClippedKineticWord(ctx, 'INSAN', 0, 10, 310, F.ultra, C.chalk, invLerp(0.0, 0.30, lt), {
        tracking: 26,
        stagger: 0.055,
        rise: 340,
      });

      ctx.font = `20px ${F.mono}`;
      ctx.fillStyle = C.gold;
      ctx.globalAlpha = p;
      drawTrackedText(ctx, '05.B // HUMANITY  ×  INTELLIGENCE', 0, -210, 7);
      ctx.fillStyle = C.chalk;
      ctx.globalAlpha = 0.7 * p;
      drawTrackedText(ctx, 'MEMBANGUN MANUSIA UNGGUL BERDAYA CIPTA', 0, 215, 6);
      ctx.restore();
      return;
    }

    // 5C: 8.55 -> 9.25s : MAHARDIKA (Monumental Gold & Chalk Sunburst Crest!)
    const lt = t - 8.55; // 0.00 -> 0.70s
    const p = ease.expoOut(invLerp(0.0, 0.30, lt));

    ctx.fillStyle = C.obsidian;
    ctx.fillRect(0, 0, W, H);

    // Grand golden radial sunburst rays rotating majestically!
    ctx.save();
    ctx.translate(W / 2, H / 2);
    const numRays = 24;
    for (let i = 0; i < numRays; i++) {
      const a = (i / numRays) * Math.PI * 2 + lt * 0.22;
      ctx.save();
      ctx.rotate(a);
      const rg = ctx.createLinearGradient(0, 0, 1150, 0);
      rg.addColorStop(0, `rgba(255, 184, 48, ${i % 2 === 0 ? 0.26 : 0.10})`);
      rg.addColorStop(0.6, 'rgba(255, 122, 38, 0.05)');
      rg.addColorStop(1, 'rgba(7, 8, 12, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(1150 * p, -28);
      ctx.lineTo(1150 * p, 28);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Expanding geometric compass octagon crest
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-lt * 0.35);
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.45 * p;
    const rad = 390 * p;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Monumental Gold-Gradient "MAHARDIKA" with strictly glyph-masked specular gleam!
    const punch = 1 + 0.08 * impactDecay(t, 8.55, 10);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(punch, punch);

    if (glintCanvas) {
      const gctx = glintCanvas.getContext('2d');
      gctx.clearRect(0, 0, W, 320);
      gctx.save();
      const goldGrad = gctx.createLinearGradient(W / 2 - 760, 60, W / 2 + 760, 260);
      goldGrad.addColorStop(0, '#FFE394');
      goldGrad.addColorStop(0.35, C.gold);
      goldGrad.addColorStop(0.65, '#FFF3D1');
      goldGrad.addColorStop(1, C.amber);

      drawClippedKineticWord(gctx, 'MAHARDIKA', W / 2, 164, 212, F.ultra, goldGrad, invLerp(0.0, 0.28, lt), {
        tracking: 12,
        stagger: 0.036,
        rise: 260,
      });

      // Strictly masked metallic specular light sweep inside letterforms ONLY!
      const gleamX = lerp(140, W - 140, ease.cubicInOut(invLerp(0.16, 0.68, lt)));
      gctx.globalCompositeOperation = 'source-atop';
      const gl = gctx.createLinearGradient(gleamX - 180, 40, gleamX + 180, 280);
      gl.addColorStop(0, 'rgba(255,255,255,0)');
      gl.addColorStop(0.5, 'rgba(255,252,240,0.88)');
      gl.addColorStop(1, 'rgba(255,255,255,0)');
      gctx.fillStyle = gl;
      gctx.fillRect(0, 0, W, 320);
      gctx.restore();
      ctx.drawImage(glintCanvas, -W / 2, -154);
    } else {
      const goldGrad = ctx.createLinearGradient(-760, -100, 760, 100);
      goldGrad.addColorStop(0, '#FFE394');
      goldGrad.addColorStop(0.35, C.gold);
      goldGrad.addColorStop(0.65, '#FFF3D1');
      goldGrad.addColorStop(1, C.amber);
      drawClippedKineticWord(ctx, 'MAHARDIKA', 0, 10, 212, F.ultra, goldGrad, invLerp(0.0, 0.28, lt), {
        tracking: 12,
        stagger: 0.036,
        rise: 260,
      });
    }

    ctx.font = `20px ${F.mono}`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.chalk;
    ctx.globalAlpha = p;
    drawTrackedText(ctx, '05.C // NOBLE  •  SOVEREIGN  •  ENLIGHTENED', 0, -172, 7);
    ctx.fillStyle = C.gold;
    drawTrackedText(ctx, 'UNIVERSITAS INSAN MAHARDIKA', 0, 178, 9);
    ctx.restore();
  }

  // ==================== ACT 7 & 8: GRAND MONOLITH LOCKUP (10.00s - 15.00s) ====================
  function drawAct7And8(ctx, t, glintCanvas) {
    const lt = t - 10.00; // 0.00 -> 5.00s
    const dropP = ease.expoOut(invLerp(0.0, 0.55, lt));
    const settleScale = lerp(1.12, 1.0, ease.expoOut(invLerp(0.0, 0.65, lt)));
    const breathe = 1 + Math.sin(lt * 1.4) * 0.006;

    // Act 8 Outro iris/shutter close (14.20s -> 15.00s)
    const outroFade = ease.cubicInOut(invLerp(4.20, 4.92, lt));
    const shutterClose = ease.expoIn(invLerp(4.40, 4.96, lt));

    // Deep obsidian velvet studio backdrop
    ctx.fillStyle = C.obsidianDeep;
    ctx.fillRect(0, 0, W, H);

    // Rich Dual-Tone Volumetric Backlighting (Cobalt left-top + Mahardika Gold right-bottom)
    const glowBreath = 0.9 + 0.1 * Math.sin(lt * 2.2);
    const g1 = ctx.createRadialGradient(W * 0.32, H * 0.36, 40, W * 0.38, H * 0.44, 980);
    g1.addColorStop(0, `rgba(30, 75, 255, ${0.26 * dropP * glowBreath})`);
    g1.addColorStop(0.55, `rgba(0, 240, 212, ${0.07 * dropP})`);
    g1.addColorStop(1, 'rgba(4, 5, 8, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(W * 0.68, H * 0.66, 40, W * 0.62, H * 0.60, 960);
    g2.addColorStop(0, `rgba(255, 184, 48, ${0.24 * dropP * glowBreath})`);
    g2.addColorStop(0.55, `rgba(255, 122, 38, ${0.08 * dropP})`);
    g2.addColorStop(1, 'rgba(4, 5, 8, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // Subtle precision background grid
    drawSwissGrid(ctx, C.chalk, 0.045 * dropP, 120);

    // 3D Rotating Meridian Globe + Golden Ratio Orbital Rings behind lockup!
    drawHeroMeridianGlobe(ctx, lt, dropP);

    // Subtle drifting luminous dust particles (cobalt, cyan, gold)
    ctx.save();
    for (let i = 0; i < 65; i++) {
      const pt = PARTICLES[i];
      const px = ((pt.x * 0.5 + 0.5) * W + Math.sin(lt * 0.6 + pt.phase) * 34 + W) % W;
      const py = ((pt.y * 0.5 + 0.5) * H - lt * 18 * pt.speed + H) % H;
      const alpha = (0.18 + 0.35 * (0.5 + 0.5 * Math.sin(lt * 2.6 + pt.phase))) * dropP * (1 - outroFade);
      ctx.fillStyle = i % 3 === 0 ? C.gold : i % 3 === 1 ? C.cyan : C.chalk;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(px, py, pt.size * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Explosion Shockwave Ring right on the 10.00s bass drop!
    if (lt < 0.85) {
      const sw = ease.expoOut(invLerp(0.0, 0.78, lt));
      ctx.save();
      ctx.strokeStyle = C.cyan;
      ctx.lineWidth = (1 - sw) * 14 + 1;
      ctx.globalAlpha = (1 - sw) * 0.75;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, sw * 1250, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = C.gold;
      ctx.lineWidth = (1 - sw) * 8 + 1;
      ctx.globalAlpha = (1 - sw) * 0.55;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, sw * 960, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // ==================== 3-TIER LOCKED MONOLITH TYPOGRAPHY ====================
    ctx.save();
    ctx.translate(W / 2, H / 2 + 12);
    ctx.scale(settleScale * breathe, settleScale * breathe);

    // 0) Geometric Crest Emblem (self-drawing above lockup at 10.4s -> 12.6s!)
    const crestP = ease.expoOut(invLerp(0.35, 1.85, lt));
    const crestGlint = ease.cubicInOut(invLerp(1.90, 2.85, lt));
    drawUnimaCrest(ctx, 0, -295, crestP, crestGlint, lt);

    // 1) TIER 1: "AYO KULIAH" Kicker Pill + Flanking Architectural Hairlines
    const t1P = ease.expoOut(invLerp(0.04, 0.52, lt));
    ctx.save();
    ctx.translate(0, -162);
    ctx.globalAlpha = t1P;
    // Flanking gradient rules
    const flankW = 290 * t1P;
    const flL = ctx.createLinearGradient(-220 - flankW, 0, -220, 0);
    flL.addColorStop(0, 'rgba(0,240,212,0)');
    flL.addColorStop(1, C.cyan);
    ctx.fillStyle = flL;
    ctx.fillRect(-220 - flankW, -1.5, flankW, 3);
    const flR = ctx.createLinearGradient(220, 0, 220 + flankW, 0);
    flR.addColorStop(0, C.cyan);
    flR.addColorStop(1, 'rgba(0,240,212,0)');
    ctx.fillStyle = flR;
    ctx.fillRect(220, -1.5, flankW, 3);

    // Crisp Cobalt Pill containing "▶ AYO KULIAH"
    const pw = 408, ph = 56;
    drawRoundedRect(ctx, -pw / 2, -ph / 2, pw, ph, 28);
    ctx.fillStyle = C.cobalt;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 240, 212, 0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = `30px ${F.bold}`;
    ctx.fillStyle = C.chalk;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, 'AYO KULIAH', 0, 2, 11);
    ctx.restore();

    // 2) TIER 2: HERO CENTERPIECE — "INFORMATIKA" (with Masked Metallic Specular Glint!)
    const t2P = invLerp(0.0, 0.48, lt);
    ctx.save();
    // Silky elliptical feathered halo behind main title (ZERO vertical cutoff edge!)
    ctx.save();
    ctx.translate(0, -16);
    ctx.scale(2.7, 0.65);
    const titleScrim = ctx.createRadialGradient(0, 0, 20, 0, 0, 350);
    titleScrim.addColorStop(0, 'rgba(4, 5, 8, 0.72)');
    titleScrim.addColorStop(0.6, 'rgba(4, 5, 8, 0.32)');
    titleScrim.addColorStop(1, 'rgba(4, 5, 8, 0)');
    ctx.fillStyle = titleScrim;
    ctx.fillRect(-380, -380, 760, 760);
    ctx.restore();

    // Draw "INFORMATIKA" onto offscreen glint canvas so specular light sweeps ONLY inside glyphs!
    if (glintCanvas) {
      const gctx = glintCanvas.getContext('2d');
      gctx.clearRect(0, 0, W, 320);
      gctx.save();
      drawClippedKineticWord(gctx, 'INFORMATIKA', W / 2, 160, 186, F.ultra, C.chalk, t2P, {
        tracking: 12,
        stagger: 0.025,
        rise: 210,
      });

      // Metallic Specular Light Sweep (11.00s -> 11.95s, i.e., lt 1.00 -> 1.95s, plus gentle 2nd pass at lt 3.2s)
      gctx.globalCompositeOperation = 'source-atop';
      for (const [s0, s1, col] of [
        [0.95, 1.95, 'rgba(0, 240, 212, 0.92)'],
        [1.06, 2.04, 'rgba(255, 255, 255, 0.95)'],
        [2.90, 3.85, 'rgba(255, 198, 86, 0.65)'],
      ]) {
        if (lt >= s0 && lt <= s1) {
          const sp = ease.cubicInOut(invLerp(s0, s1, lt));
          const sx = lerp(120, W - 120, sp);
          const sg = gctx.createLinearGradient(sx - 190, 40, sx + 190, 280);
          sg.addColorStop(0, 'rgba(255,255,255,0)');
          sg.addColorStop(0.5, col);
          sg.addColorStop(1, 'rgba(255,255,255,0)');
          gctx.fillStyle = sg;
          gctx.fillRect(0, 0, W, 320);
        }
      }
      gctx.restore();
      ctx.drawImage(glintCanvas, -W / 2, -172);
    } else {
      drawClippedKineticWord(ctx, 'INFORMATIKA', 0, -12, 186, F.ultra, C.chalk, t2P, {
        tracking: 12,
        stagger: 0.025,
        rise: 210,
      });
    }
    ctx.restore();

    // 3) TIER 3: "DI" Pill + "UNIVERSITAS INSAN MAHARDIKA" Noble Gold Foundation!
    const t3P = ease.expoOut(invLerp(0.14, 0.68, lt));
    ctx.save();
    ctx.translate(0, 128);
    ctx.globalAlpha = t3P;

    // Gold horizontal divider bar with diamond center accent
    const divW = 1420 * t3P;
    const dg = ctx.createLinearGradient(-divW / 2, 0, divW / 2, 0);
    dg.addColorStop(0, 'rgba(255, 184, 48, 0)');
    dg.addColorStop(0.2, 'rgba(255, 184, 48, 0.85)');
    dg.addColorStop(0.5, '#FFF2CC');
    dg.addColorStop(0.8, 'rgba(255, 184, 48, 0.85)');
    dg.addColorStop(1, 'rgba(255, 184, 48, 0)');
    ctx.fillStyle = dg;
    ctx.fillRect(-divW / 2, -32, divW, 2.5);

    // Measure "DI" badge + "UNIVERSITAS INSAN MAHARDIKA" to center them cleanly as one unified line!
    ctx.font = `62px ${F.bold}`;
    const uniText = 'UNIVERSITAS INSAN MAHARDIKA';
    const uniW = measureTrackedWidth(ctx, uniText, 7);
    const diBoxW = 78;
    const gapDi = 26;
    const totalLineW = diBoxW + gapDi + uniW;
    const startX = -totalLineW / 2;

    // Crisp "DI" golden-outlined architectural badge
    const slideUp3 = (1 - t3P) * 44;
    ctx.save();
    ctx.translate(0, 32 + slideUp3);
    drawRoundedRect(ctx, startX, -28, diBoxW, 56, 10);
    ctx.fillStyle = C.gold;
    ctx.fill();
    ctx.font = `34px ${F.ultra}`;
    ctx.fillStyle = C.obsidian;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, 'DI', startX + diBoxW / 2, 2, 2);

    // "UNIVERSITAS INSAN MAHARDIKA" in luminous warm gold gradient!
    const uGrad = ctx.createLinearGradient(startX + diBoxW, 0, startX + totalLineW, 0);
    uGrad.addColorStop(0, '#FFF5D6');
    uGrad.addColorStop(0.45, C.gold);
    uGrad.addColorStop(0.85, '#FFD36E');
    uGrad.addColorStop(1, C.amber);
    ctx.font = `62px ${F.bold}`;
    ctx.fillStyle = uGrad;
    drawTrackedText(ctx, uniText, startX + diBoxW + gapDi, 2, 7, 'left');
    ctx.restore();

    // 4) Bottom Micro-Tagline Ticker
    const t4P = ease.expoOut(invLerp(0.45, 1.15, lt));
    ctx.save();
    ctx.globalAlpha = t4P * 0.72;
    ctx.font = `19px ${F.mono}`;
    ctx.fillStyle = C.chalk;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, 'INOVASI   •   LOGIKA   •   KARYA   •   MASA DEPAN', 0, 146 + (1 - t4P) * 18, 7);
    ctx.restore();

    ctx.restore();
    ctx.restore();

    // ==================== ACT 8: CLEAN SIGNATURE OUTRO (14.20s - 15.00s) ====================
    if (outroFade > 0.001) {
      ctx.save();
      ctx.fillStyle = C.obsidianDeep;
      ctx.globalAlpha = outroFade * 0.72;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    if (shutterClose > 0.001) {
      const hClose = (H / 2) * shutterClose;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, hClose);
      ctx.fillRect(0, H - hClose, W, hClose);

      // Final vanishing cyan-gold 2px horizon seam that cleanly disappears at frame 448!
      const lineFade = 1 - ease.expoIn(invLerp(4.78, 4.97, lt));
      if (lineFade > 0.01) {
        const lw = W * (1 - ease.expoIn(invLerp(4.62, 4.97, lt)));
        const hg = ctx.createLinearGradient(W / 2 - lw / 2, 0, W / 2 + lw / 2, 0);
        hg.addColorStop(0, 'rgba(0,240,212,0)');
        hg.addColorStop(0.3, C.cyan);
        hg.addColorStop(0.5, C.chalk);
        hg.addColorStop(0.7, C.gold);
        hg.addColorStop(1, 'rgba(255,184,48,0)');
        ctx.save();
        ctx.fillStyle = hg;
        ctx.globalAlpha = lineFade;
        ctx.fillRect(W / 2 - lw / 2, H / 2 - 1.5, lw, 3);
        ctx.restore();
      }
    }
  }

  // Slow-breathing 3D Meridian Globe behind the Grand Monolith Lockup
  function drawHeroMeridianGlobe(ctx, lt, dropP) {
    const rad = 2.65 * ease.expoOut(clamp(dropP * 1.15));
    const camZ = 5.6;
    const fov = 940;
    const rx = 0.34;
    const ry = lt * 0.24;

    ctx.save();
    // Longitude meridians
    for (let m = 0; m < 10; m++) {
      const lon = (m / 10) * Math.PI + ry;
      ctx.beginPath();
      let started = false;
      for (let s = 0; s <= 36; s++) {
        const lat = (s / 36) * Math.PI - Math.PI / 2;
        const p = [
          Math.cos(lat) * Math.cos(lon) * rad,
          Math.sin(lat) * rad,
          Math.cos(lat) * Math.sin(lon) * rad,
        ];
        const r = rot3D(p, rx, 0, 0.14);
        const proj = project3D(r, fov, camZ);
        if (!proj) continue;
        if (!started) { ctx.moveTo(proj.x, proj.y); started = true; }
        else ctx.lineTo(proj.x, proj.y);
      }
      ctx.strokeStyle = m % 2 === 0 ? C.cobalt : C.cyan;
      ctx.lineWidth = 1.25;
      ctx.globalAlpha = 0.17 * dropP;
      ctx.stroke();
    }

    // Latitude parallels
    for (const latDeg of [-45, -20, 0, 20, 45]) {
      const lat = (latDeg * Math.PI) / 180;
      ctx.beginPath();
      let started = false;
      for (let s = 0; s <= 48; s++) {
        const lon = (s / 48) * Math.PI * 2 + ry;
        const p = [
          Math.cos(lat) * Math.cos(lon) * rad,
          Math.sin(lat) * rad,
          Math.cos(lat) * Math.sin(lon) * rad,
        ];
        const r = rot3D(p, rx, 0, 0.14);
        const proj = project3D(r, fov, camZ);
        if (!proj) continue;
        if (!started) { ctx.moveTo(proj.x, proj.y); started = true; }
        else ctx.lineTo(proj.x, proj.y);
      }
      ctx.strokeStyle = latDeg === 0 ? C.gold : C.chalk;
      ctx.lineWidth = latDeg === 0 ? 1.8 : 1.0;
      ctx.globalAlpha = (latDeg === 0 ? 0.30 : 0.11) * dropP;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Self-drawing architectural UNIMA emblem crest (diamond node + golden orbital arcs)
  function drawUnimaCrest(ctx, x, y, p, glint, lt) {
    if (p <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);

    // Outer golden arcs drawing symmetrically
    const arcSpan = Math.PI * 0.72 * p;
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = 0.9 * p;
    ctx.beginPath();
    ctx.arc(0, 0, 42, -Math.PI / 2 - arcSpan, -Math.PI / 2 + arcSpan);
    ctx.stroke();

    // Inner cyan counter-arc
    ctx.strokeStyle = C.cyan;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.85 * p;
    ctx.beginPath();
    ctx.arc(0, 0, 30, Math.PI / 2 - arcSpan * 0.8, Math.PI / 2 + arcSpan * 0.8);
    ctx.stroke();

    // Central luminous diamond prism (logic + noble spark)
    const d = 16 * ease.backOut(p, 1.4);
    ctx.save();
    ctx.rotate(Math.sin(lt * 1.6) * 0.08);
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.moveTo(0, -d);
    ctx.lineTo(d * 0.82, 0);
    ctx.lineTo(0, d);
    ctx.lineTo(-d * 0.82, 0);
    ctx.closePath();
    ctx.fill();

    // Tiny white inner core
    ctx.fillStyle = C.chalk;
    ctx.beginPath();
    ctx.arc(0, 0, 4 * p, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crosshair flare glint peak around 12.2s!
    const flare = Math.sin(glint * Math.PI);
    if (flare > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const fl = 95 * flare;
      const gH = ctx.createLinearGradient(-fl, 0, fl, 0);
      gH.addColorStop(0, 'rgba(255,255,255,0)');
      gH.addColorStop(0.5, `rgba(255,244,210,${0.9 * flare})`);
      gH.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gH;
      ctx.fillRect(-fl, -2, fl * 2, 4);

      const gV = ctx.createLinearGradient(0, -fl * 0.7, 0, fl * 0.7);
      gV.addColorStop(0, 'rgba(255,255,255,0)');
      gV.addColorStop(0.5, `rgba(0,240,212,${0.75 * flare})`);
      gV.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gV;
      ctx.fillRect(-2, -fl * 0.7, 4, fl * 1.4);
      ctx.restore();
    }

    ctx.restore();
  }

  // ==================== CORE SCENE DISPATCHER (PURE FUNCTION OF TIME t) ====================
  function renderCoreScene(ctx, t, glintCanvas) {
    const tc = clamp(t, 0, DURATION);
    if (tc < 0.50) {
      drawAct0(ctx, tc);
    } else if (tc < 1.75) {
      drawAct1(ctx, tc);
    } else if (tc < 3.25) {
      drawAct2(ctx, tc);
    } else if (tc < 6.50) {
      drawAct3(ctx, tc);
    } else if (tc < 7.25) {
      drawAct4(ctx, tc);
    } else if (tc < 9.25) {
      drawAct5(ctx, tc, glintCanvas);
    } else {
      drawAct7And8(ctx, tc, glintCanvas);
    }
  }

  // ==================== ACT 6: THE REWIND MOMENT! (9.25s - 10.00s) ====================
  // Real multi-timestamp optical prism slit-scan scrubbing backwards through ACTUAL earlier scenes!
  function renderRewindAct6(ctx, t, prismBuffers) {
    const lt = t - 9.25; // 0.00 -> 0.75s
    const NUM_STRIPS = 14;
    const ANGLE = -0.26; // Dynamic -15 deg optical prism louver angle

    // Phase 6A (0.00 -> 0.13s): Tape-stop freeze & optical glass fracture across MAHARDIKA!
    // Phase 6B (0.13 -> 0.67s): Accelerating 4x->12x multi-strip REVERSE TIME-SCRUB!
    // Phase 6C (0.67 -> 0.75s): Singularity implosion into razor energy core before 10.00s drop!

    ctx.fillStyle = C.obsidianDeep;
    ctx.fillRect(0, 0, W, H);

    const brakeP = invLerp(0.0, 0.13, lt);
    const scrubU = invLerp(0.13, 0.67, lt);
    const implodeP = ease.expoIn(invLerp(0.65, 0.745, lt));

    // Base rewound timestamp scrubbing smoothly from 9.18s -> 0.58s!
    const tBase = lt < 0.13
      ? lerp(9.22, 9.10, ease.quartOut(brakeP))
      : lerp(9.18, 0.58, Math.pow(scrubU, 1.28));

    // Render 5 staggered past timestamps into offscreen buffers so neighboring prism strips
    // simultaneously refract DIFFERENT iconic acts in reverse (e.g. MAHARDIKA | INSAN | DI | INFORMATIKA | KULIAH)!
    const spreadSpan = lt < 0.13 ? lerp(0.0, 0.25, brakeP) : lerp(0.85, 2.35, Math.sin(scrubU * Math.PI));
    const offsets = [-1.0, -0.5, 0.0, 0.5, 1.0];
    for (let b = 0; b < prismBuffers.length; b++) {
      const tb = clamp(tBase + offsets[b] * spreadSpan, 0.52, 9.23);
      const bctx = prismBuffers[b].getContext('2d');
      bctx.clearRect(0, 0, W, H);
      renderCoreScene(bctx, tb, null);
    }

    // Draw 14 diagonal glass-prism louver strips
    ctx.save();
    // During singularity implosion (9.90->10.00s), collapse vertical scale to a razor beam!
    if (implodeP > 0.001) {
      ctx.translate(W / 2, H / 2);
      ctx.scale(1 + implodeP * 0.28, Math.max(0.008, 1 - implodeP * 0.992));
      ctx.translate(-W / 2, -H / 2);
    }

    const diagSpan = 2600;
    const stripW = diagSpan / NUM_STRIPS;

    for (let i = 0; i < NUM_STRIPS; i++) {
      const norm = i / (NUM_STRIPS - 1); // 0..1
      // Map strip index to one of the 5 staggered time buffers
      const bufIdx = Math.min(prismBuffers.length - 1, Math.floor(norm * prismBuffers.length));
      const srcCanvas = prismBuffers[bufIdx];

      // Staggered shear slide along the prism cut direction
      const energy = lt < 0.13 ? brakeP * 0.6 : Math.sin(scrubU * Math.PI) * 1.15 + 0.25;
      const shear = ((i % 2 === 0 ? 1 : -1) * 58 + (norm - 0.5) * 140) * energy;
      const zoom = 1.0 + 0.06 * energy * (i % 3 === 0 ? 1 : -0.4);

      ctx.save();
      // Define tilted rectangular strip clip region
      ctx.translate(W / 2, H / 2);
      ctx.rotate(ANGLE);
      const sx = -diagSpan / 2 + i * stripW;
      ctx.beginPath();
      ctx.rect(sx, -1400, stripW + 1.5, 2800);
      ctx.clip();

      // Rotate back to draw the actual past scene canvas inside the diagonal glass louver!
      ctx.rotate(-ANGLE);
      ctx.translate(Math.cos(ANGLE + Math.PI / 2) * shear, Math.sin(ANGLE + Math.PI / 2) * shear);
      ctx.scale(zoom, zoom);
      ctx.drawImage(srcCanvas, -W / 2, -H / 2);

      // Subtle prism RGB chromatic fringe inside alternate louvers
      if (energy > 0.15) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.22 * energy;
        ctx.drawImage(srcCanvas, -W / 2 + 12 * energy, -H / 2);
      }

      // Luminous glass-prism bevel edge highlight along the cut line
      ctx.globalCompositeOperation = 'source-over';
      ctx.rotate(ANGLE);
      const edgeG = ctx.createLinearGradient(sx, 0, sx + 14, 0);
      edgeG.addColorStop(0, `rgba(0, 240, 212, ${0.72 * clamp(energy + 0.25)})`);
      edgeG.addColorStop(0.5, `rgba(255, 255, 255, ${0.42 * clamp(energy + 0.2)})`);
      edgeG.addColorStop(1, 'rgba(0, 240, 212, 0)');
      ctx.fillStyle = edgeG;
      ctx.fillRect(sx, -1400, 14, 2800);
      ctx.restore();
    }
    ctx.restore();

    // Subtle analog CRT / VHS horizontal scanlines during rewind!
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let y = 0; y < H; y += 6) {
      ctx.fillRect(0, y, W, 2);
    }
    ctx.restore();

    // Blinding Singularity Core Glow right before the 10.00s bass drop (9.90s -> 10.00s)
    if (implodeP > 0.05) {
      ctx.save();
      const sg = ctx.createLinearGradient(0, H / 2 - 40, 0, H / 2 + 40);
      sg.addColorStop(0, 'rgba(0,240,212,0)');
      sg.addColorStop(0.5, `rgba(255,255,255,${implodeP})`);
      sg.addColorStop(1, 'rgba(0,240,212,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, H / 2 - 40, W, 80);

      // Blinding central spark
      const cg = ctx.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, 260 * implodeP);
      cg.addColorStop(0, `rgba(255,255,255,${implodeP})`);
      cg.addColorStop(0.4, `rgba(0,240,212,${0.8 * implodeP})`);
      cg.addColorStop(1, 'rgba(0,240,212,0)');
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // ==================== SHARP REWIND TIMECODE HUD OVERLAY ====================
    if (implodeP < 0.85) {
      const hudAlpha = 1 - implodeP;
      ctx.save();
      ctx.globalAlpha = hudAlpha;

      // Top-left Vermilion REW Badge (iconic broadcast/cinema rewind cue!)
      drawRoundedRect(ctx, 74, 58, 286, 54, 8);
      ctx.fillStyle = C.vermilion;
      ctx.fill();
      ctx.font = `24px ${F.mono}`;
      ctx.fillStyle = C.chalk;
      ctx.textBaseline = 'middle';
      const chevrons = Math.floor(lt * 24) % 2 === 0 ? '◄◄' : '◄ ';
      drawTrackedText(ctx, `${chevrons} REW  8.0×`, 217, 86, 3);

      // Top-right Live Reverse-Spinning Timecode matching tBase!
      const sec = Math.floor(tBase);
      const frm = Math.floor((tBase - sec) * FPS);
      const tcStr = `00:0${sec}:${String(frm).padStart(2, '0')} // SCRUB`;
      drawRoundedRect(ctx, W - 384, 58, 310, 54, 8);
      ctx.fillStyle = 'rgba(7, 8, 12, 0.82)';
      ctx.fill();
      ctx.strokeStyle = C.cyan;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = C.cyan;
      drawTrackedText(ctx, tcStr, W - 229, 86, 3);

      // Bottom Live Playhead Scrubber Bar whipping right-to-left across act markers!
      const barX = 140, barY = H - 84, barW = W - 280;
      ctx.fillStyle = 'rgba(7, 8, 12, 0.78)';
      drawRoundedRect(ctx, barX - 24, barY - 30, barW + 48, 60, 10);
      ctx.fill();

      ctx.fillStyle = 'rgba(244, 241, 234, 0.22)';
      ctx.fillRect(barX, barY - 2, barW, 4);

      const playFrac = clamp(tBase / 9.25);
      ctx.fillStyle = C.cyan;
      ctx.fillRect(barX, barY - 2, barW * playFrac, 4);

      // Act labels along scrubber (crisp alternating alignment so zero labels ever crowd!)
      const marks = [
        { t: 0.50, n: 'AYO', above: false },
        { t: 1.75, n: 'KULIAH', above: false },
        { t: 3.25, n: 'INFORMATIKA', above: false },
        { t: 6.50, n: 'DI', above: true },
        { t: 7.25, n: 'UNIVERSITAS', above: false },
        { t: 7.90, n: 'INSAN', above: true },
        { t: 8.60, n: 'MAHARDIKA', above: false },
      ];
      ctx.font = `12px ${F.mono}`;
      for (const m of marks) {
        const mx = barX + (m.t / 9.25) * barW;
        ctx.fillStyle = m.t <= tBase ? C.chalk : 'rgba(244,241,234,0.40)';
        ctx.fillRect(mx - 1, barY - 7, 2, 14);
        drawTrackedText(ctx, m.n, mx, m.above ? barY - 19 : barY + 19, 2);
      }

      // Glowing playhead diamond zipping leftwards!
      const px = barX + barW * playFrac;
      ctx.fillStyle = C.vermilion;
      ctx.fillRect(px - 3, barY - 16, 6, 32);
      ctx.restore();
    }
  }

  // ==================== PRECISION EDITORIAL HUD & REGISTRATION MARKS ====================
  function drawEditorialChrome(ctx, t) {
    // Cleanly fade out HUD chrome during Act 6 (has its own REW HUD) and late Act 7/8
    if (t >= 9.25 && t < 10.00) return;
    const isLightBg = (t >= 1.75 && t < 3.15) || (t >= 6.50 && t < 7.22);
    const fadeOut = 1 - ease.cubicInOut(invLerp(10.6, 12.2, t));
    const fadeIn = ease.expoOut(invLerp(0.15, 0.55, t));
    const alpha = fadeIn * fadeOut * 0.42;
    if (alpha <= 0.01) return;

    const col = isLightBg ? C.ink : C.chalk;
    ctx.save();
    ctx.globalAlpha = alpha;
    // Four corner registration crosshairs
    drawCrosshair(ctx, 56, 56, 11, col, 1, 1.5);
    drawCrosshair(ctx, W - 56, 56, 11, col, 1, 1.5);
    drawCrosshair(ctx, 56, H - 56, 11, col, 1, 1.5);
    drawCrosshair(ctx, W - 56, H - 56, 11, col, 1, 1.5);

    // Subtle timecode & reel metadata
    ctx.font = `14px ${F.mono}`;
    ctx.fillStyle = col;
    ctx.textBaseline = 'middle';
    const sec = Math.floor(t);
    const frm = Math.floor((t - sec) * FPS);
    drawTrackedText(
      ctx,
      `TC 00:${String(sec).padStart(2, '0')}:${String(frm).padStart(2, '0')} // 30FPS`,
      84,
      56,
      3,
      'left'
    );
    drawTrackedText(ctx, 'UNIMA // INFORMATIKA', W - 84, 56, 4, 'right');

    // Bottom progress hairline
    ctx.fillStyle = col;
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillRect(84, H - 56, W - 168, 1.5);
    ctx.globalAlpha = alpha * 0.9;
    ctx.fillRect(84, H - 56, (W - 168) * (t / DURATION), 2);
    ctx.restore();
  }

  // ==================== MAIN ENGINE CLASS (WITH POST-FX & SUBFRAME MOTION BLUR) ====================
  class MotionEngine {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.canvas.width = W;
      this.canvas.height = H;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.highQuality = opts.highQuality !== false; // Enable 3-pass temporal motion blur + RGB split

      // Offscreen buffers (allocated once, zero GC churn!)
      this.sceneBuf = this._makeBuf(W, H);
      this.accumBuf = this._makeBuf(W, H);
      this.bloomBuf = this._makeBuf(W / 4, H / 4);
      this.glintBuf = this._makeBuf(W, 320);
      this.caBufR = this._makeBuf(W / 2, H / 2);
      this.caBufC = this._makeBuf(W / 2, H / 2);
      this.prismBufs = Array.from({ length: 5 }, () => this._makeBuf(W, H));

      // Pre-rendered organic 35mm film grain tile (256x256)
      this.grainTile = this._makeGrainTile(256);
    }

    _actStartFor(t) {
      const cuts = [0, 0.50, 1.75, 3.25, 4.00, 6.50, 7.25, 7.90, 8.55, 9.25, 10.00];
      let start = 0;
      for (const c of cuts) {
        if (t >= c) start = c;
      }
      return start;
    }

    _makeBuf(w, h) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    }

    _makeGrainTile(size) {
      const c = this._makeBuf(size, size);
      const gctx = c.getContext('2d');
      const img = gctx.createImageData(size, size);
      const r = mulberry32(99103);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(r() * 255);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      gctx.putImageData(img, 0, 0);
      return c;
    }

    _isHighMotion(t) {
      return (
        (t >= 0.48 && t <= 0.72) ||
        (t >= 1.60 && t <= 1.98) ||
        (t >= 2.75 && t <= 4.18) ||
        (t >= 5.75 && t <= 6.62) ||
        (t >= 6.95 && t <= 7.45) ||
        (t >= 7.86 && t <= 8.10) ||
        (t >= 8.52 && t <= 8.78) ||
        (t >= 9.95 && t <= 10.35)
      );
    }

    _computeImpactEnergy(t) {
      const hits = [0.50, 1.00, 1.50, 1.75, 2.75, 3.25, 4.00, 6.50, 7.25, 7.90, 8.55, 9.25, 10.00];
      let e = 0;
      for (const h of hits) {
        e = Math.max(e, impactDecay(t, h, 14.0));
      }
      if (t >= 5.85 && t < 6.50) {
        e = Math.max(e, ease.expoIn(invLerp(5.85, 6.48, t)) * 0.9);
      }
      if (t >= 9.25 && t < 10.00) {
        e = Math.max(e, 0.75);
      }
      return clamp(e);
    }

    _renderSingleInstant(ctx, t) {
      if (t >= 9.25 && t < 10.00) {
        renderRewindAct6(ctx, t, this.prismBufs);
      } else {
        renderCoreScene(ctx, t, this.glintBuf);
      }
      drawEditorialChrome(ctx, t);
    }

    renderAtTime(t) {
      const tc = clamp(t, 0, DURATION);
      const outCtx = this.ctx;
      const sctx = this.sceneBuf.getContext('2d');

      // 1) Multi-subframe Temporal Motion Blur during high-velocity transitions (HQ render mode)
      //    Strictly clamped to current act boundary so hard cuts remain 100% surgical!
      const actStart = this._actStartFor(tc);
      if (this.highQuality && this._isHighMotion(tc) && (tc - actStart) > 0.012) {
        const actx = this.accumBuf.getContext('2d');
        const subOffsets = [-0.011, -0.0055, 0.0];
        const alphas = [1.0, 0.50, 0.48];
        actx.globalAlpha = 1;
        actx.fillStyle = '#000';
        actx.fillRect(0, 0, W, H);
        for (let i = 0; i < subOffsets.length; i++) {
          const ts = Math.max(actStart, clamp(tc + subOffsets[i], 0, DURATION));
          this._renderSingleInstant(sctx, ts);
          actx.globalAlpha = alphas[i];
          actx.drawImage(this.sceneBuf, 0, 0);
        }
        actx.globalAlpha = 1;
        sctx.drawImage(this.accumBuf, 0, 0);
      } else {
        this._renderSingleInstant(sctx, tc);
      }

      // 2) Micro-Camera Shake on major musical hits (subtle, tactile, never nauseating!)
      const impact = this._computeImpactEnergy(tc);
      const frameIdx = Math.round(tc * FPS);
      const rShake = mulberry32(frameIdx * 7919 + 13);
      const shakeMag = impact * (tc >= 9.25 && tc < 10.0 ? 8.5 : 5.5);
      const shX = (rShake() - 0.5) * 2 * shakeMag;
      const shY = (rShake() - 0.5) * 2 * shakeMag;
      const zoomPad = shakeMag > 0.4 ? 1 + (shakeMag / W) * 2.2 : 1;

      outCtx.save();
      outCtx.fillStyle = C.obsidianDeep;
      outCtx.fillRect(0, 0, W, H);
      outCtx.translate(W / 2 + shX, H / 2 + shY);
      outCtx.scale(zoomPad, zoomPad);
      outCtx.drawImage(this.sceneBuf, -W / 2, -H / 2);
      outCtx.restore();

      // 3) True Optical Red/Cyan Chromatic Aberration Fringe on dark acts & high impacts
      const isBrightSwiss = (tc >= 1.75 && tc < 3.12) || (tc >= 6.50 && tc < 7.20);
      const caShift = impact * (tc >= 9.25 && tc < 10.0 ? 11 : 7.5);
      if (caShift > 1.2 && !isBrightSwiss) {
        const hw = W / 2, hh = H / 2;
        const rctx = this.caBufR.getContext('2d');
        rctx.globalCompositeOperation = 'source-over';
        rctx.drawImage(this.sceneBuf, 0, 0, hw, hh);
        rctx.globalCompositeOperation = 'multiply';
        rctx.fillStyle = '#FF2A4A';
        rctx.fillRect(0, 0, hw, hh);
        rctx.globalCompositeOperation = 'source-over';

        const cctx = this.caBufC.getContext('2d');
        cctx.globalCompositeOperation = 'source-over';
        cctx.drawImage(this.sceneBuf, 0, 0, hw, hh);
        cctx.globalCompositeOperation = 'multiply';
        cctx.fillStyle = '#00F0FF';
        cctx.fillRect(0, 0, hw, hh);
        cctx.globalCompositeOperation = 'source-over';

        outCtx.save();
        outCtx.globalCompositeOperation = 'screen';
        outCtx.globalAlpha = clamp(impact * 0.34, 0, 0.38);
        outCtx.drawImage(this.caBufR, -caShift, 0, W, H);
        outCtx.drawImage(this.caBufC, caShift, 0, W, H);
        outCtx.restore();
      }

      // 4) Anamorphic Studio Bloom (Quarter-Res Soft Screen Glow on Dark Acts!)
      if (!isBrightSwiss && tc < 14.92) {
        const bctx = this.bloomBuf.getContext('2d');
        bctx.save();
        bctx.clearRect(0, 0, this.bloomBuf.width, this.bloomBuf.height);
        bctx.filter = 'blur(9px) brightness(1.15)';
        bctx.drawImage(this.sceneBuf, 0, 0, this.bloomBuf.width, this.bloomBuf.height);
        bctx.restore();

        outCtx.save();
        outCtx.globalCompositeOperation = 'screen';
        outCtx.globalAlpha = tc >= 9.25 && tc < 10.0 ? 0.34 : 0.24;
        outCtx.drawImage(this.bloomBuf, 0, 0, W, H);
        outCtx.restore();
      }

      // 5) Subtle Optical Lens Vignette
      outCtx.save();
      const vig = outCtx.createRadialGradient(W / 2, H / 2, H * 0.44, W / 2, H / 2, W * 0.68);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, isBrightSwiss ? 'rgba(10, 12, 20, 0.18)' : 'rgba(0, 0, 0, 0.46)');
      outCtx.fillStyle = vig;
      outCtx.fillRect(0, 0, W, H);
      outCtx.restore();

      // 6) Deterministic 35mm Organic Film Grain (anti-banding & tactile cinema sheen)
      if (tc < 14.95) {
        const gx = Math.floor(rShake() * 256);
        const gy = Math.floor(rShake() * 256);
        outCtx.save();
        outCtx.globalCompositeOperation = 'overlay';
        outCtx.globalAlpha = isBrightSwiss ? 0.035 : 0.042;
        const pat = outCtx.createPattern(this.grainTile, 'repeat');
        outCtx.translate(-gx, -gy);
        outCtx.fillStyle = pat;
        outCtx.fillRect(gx, gy, W, H);
        outCtx.restore();
      }

      // Guarantee pure digital black on final frame (frame 449 / 14.967s)
      if (tc >= 14.96) {
        outCtx.fillStyle = '#000000';
        outCtx.fillRect(0, 0, W, H);
      }
    }

    renderFrame(frameIndex) {
      const t = clamp(frameIndex / FPS, 0, DURATION);
      this.renderAtTime(t);
    }
  }

  global.MotionEngine = MotionEngine;
  global.MOTION_CONFIG = { W, H, FPS, DURATION, TOTAL_FRAMES };
})(window);
