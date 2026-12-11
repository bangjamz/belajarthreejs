/**
 * ============================================================================
 *  UIM INFORMATIKA V2 — "TETAP BEDA" DUAL-FORMAT MOTION ENGINE (15.0s @ 30fps)
 *  Supports bespoke native layouts:
 *    - 'landscape' : 1920x1080 (YouTube Widescreen)
 *    - 'portrait'  : 1080x1920 (IG Reels / WhatsApp Status / TikTok / Shorts)
 *  Features:
 *    - Both UIM Logos uniting with crisp white circular seal fill
 *    - 3D Logo Particle/Shard Explosion -> Bullet-Time Freeze -> Magnetic Reassembly
 *    - Both Campus Photos (incl. updated "UNIVERSITAS INSAN MAHARDIKA" signage!)
 *    - Live 3D Neural Network, Code Terminal, Big Data & ML Visualizations
 *    - Kinetic "TETAP BEDA" Acronym Collapse (Terampil Tanggap Peduli Berbudaya Dinamis Agamis)
 *    - Upbeat Playful Optical-Prism Rewind Echoes synced to G-Major 120 BPM score
 * ============================================================================
 */

(function (global) {
  'use strict';

  const FPS = 30;
  const DURATION = 15.0;
  const TOTAL_FRAMES = 450;

  // Official UIM Brand + Modern Informatics Tech Palette (Bright, Optimistic, Welcoming!)
  const C = {
    navy: '#05265E',
    navyDeep: '#041638',
    navyDark: '#061B42',
    cobalt: '#0B5ED7',
    sky: '#1E88FF',
    skyLight: '#5BB6FF',
    cyan: '#00D9C0',
    crimson: '#D61F26',
    crimsonBright: '#F02E35',
    gold: '#FFC629',
    goldDeep: '#F29F05',
    green: '#4E8C3B',
    greenBright: '#2ECC71',
    chalk: '#F6F9FE',
    white: '#FFFFFF',
    ink: '#071B3D',
  };

  const F = {
    ultra: '"Gotham Ultra", "Gotham Black", "Barlow Black", "Arial Black", sans-serif',
    black: '"Gotham Black", "Gotham Ultra", "Inter Black", "Arial Black", sans-serif',
    bold: '"Gotham Bold", "Barlow Bold", "Avenir Next", "Helvetica Neue", sans-serif',
    med: '"Gotham Medium", "Barlow Medium", "Helvetica Neue", sans-serif',
    cond: '"GothamCond Ultra", "GothamCond Bold", "DIN Condensed", "Arial Narrow", sans-serif',
    mono: '"Syne Mono", "Menlo", "Monaco", monospace',
  };

  // ==================== MATH & EASING ====================
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);

  const ease = {
    expoOut: (t) => { const x = clamp(t); return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); },
    expoIn: (t) => { const x = clamp(t); return x <= 0 ? 0 : Math.pow(2, 10 * (x - 1)); },
    quartOut: (t) => 1 - Math.pow(1 - clamp(t), 4),
    quintOut: (t) => 1 - Math.pow(1 - clamp(t), 5),
    cubicInOut: (t) => {
      const x = clamp(t);
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    },
    backOut: (t, s = 1.65) => {
      const x = clamp(t) - 1;
      return 1 + (s + 1) * x * x * x + s * x * x;
    },
    elasticPop: (t) => {
      const x = clamp(t);
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      return Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
    },
  };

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

  function impactDecay(t, hit, rate = 12.0) {
    if (t < hit) return 0;
    const dt = t - hit;
    return dt > 0.6 ? 0 : Math.exp(-dt * rate);
  }

  // ==================== DRAWING PRIMITIVES ====================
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

  function drawClippedWord(ctx, text, cx, cy, fontSize, fontFamily, color, prog, opts = {}) {
    const { tracking = 0, stagger = 0.055, rise = fontSize * 1.15, align = 'center' } = opts;
    ctx.save();
    ctx.font = `${fontSize}px ${fontFamily}`;
    ctx.textBaseline = 'middle';
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    const startX = align === 'center' ? cx - totalW / 2 : align === 'right' ? cx - totalW : cx;

    ctx.beginPath();
    ctx.rect(startX - 40, cy - fontSize * 0.65, totalW + 80, fontSize * 1.3);
    ctx.clip();

    let curX = startX;
    ctx.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) {
      const lp = clamp((prog - i * stagger) / Math.max(0.2, 1 - stagger * (chars.length - 1)));
      const e = ease.backOut(lp, 1.35);
      ctx.save();
      ctx.globalAlpha *= clamp(lp * 3.5);
      ctx.fillStyle = color;
      ctx.fillText(chars[i], curX, cy + (1 - e) * rise);
      ctx.restore();
      curX += widths[i] + tracking;
    }
    ctx.restore();
  }

  function drawGrid(ctx, W, H, color, alpha = 0.07, step = 100, ox = 0, oy = 0) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const sx = ((ox % step) + step) % step;
    const sy = ((oy % step) + step) % step;
    for (let x = sx; x <= W; x += step) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
    for (let y = sy; y <= H; y += step) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
    ctx.stroke();
    ctx.restore();
  }

  // Cover-fit image drawing with pan & zoom (zero stretching!)
  function drawImageCover(ctx, img, dx, dy, dw, dh, zoom = 1.0, focusX = 0.5, focusY = 0.5) {
    if (!img || !img.width) return;
    const iw = img.width, ih = img.height;
    const scale = Math.max(dw / iw, dh / ih) * zoom;
    const sw = dw / scale;
    const sh = dh / scale;
    const sx = clamp(focusX * iw - sw / 2, 0, Math.max(0, iw - sw));
    const sy = clamp(focusY * ih - sh / 2, 0, Math.max(0, ih - sh));
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }

  // Crisp vector tech icons drawn cleanly in code (zero emoji font drift!)
  function drawTechIcon(ctx, kind, cx, cy, r, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(2, r * 0.14);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (kind === 'ai') {
      // Neural network triad + halo
      const pts = [[-0.55, -0.45], [0.55, -0.45], [0, 0.55], [0, -0.08]];
      ctx.beginPath();
      for (const [ax, ay] of pts.slice(0, 3)) {
        ctx.moveTo(ax * r, ay * r);
        ctx.lineTo(0, -0.08 * r);
      }
      ctx.moveTo(-0.55 * r, -0.45 * r); ctx.lineTo(0.55 * r, -0.45 * r);
      ctx.stroke();
      for (const [ax, ay] of pts) {
        ctx.beginPath();
        ctx.arc(ax * r, ay * r, r * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === 'ml') {
      // Ascending ML accuracy curve + data points
      ctx.beginPath();
      ctx.moveTo(-0.65 * r, 0.55 * r);
      ctx.lineTo(0.65 * r, 0.55 * r);
      ctx.moveTo(-0.65 * r, 0.55 * r);
      ctx.lineTo(-0.65 * r, -0.55 * r);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-0.5 * r, 0.35 * r);
      ctx.quadraticCurveTo(-0.05 * r, 0.1 * r, 0.55 * r, -0.48 * r);
      ctx.stroke();
      for (const [px, py] of [[-0.42, 0.32], [-0.08, 0.08], [0.24, -0.22], [0.55, -0.48]]) {
        ctx.beginPath(); ctx.arc(px * r, py * r, r * 0.12, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === 'data') {
      // Big Data 3-tier database cylinder
      for (const oy of [-0.42, 0.0, 0.42]) {
        ctx.beginPath();
        ctx.ellipse(0, oy * r, r * 0.62, r * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-0.62 * r, -0.42 * r); ctx.lineTo(-0.62 * r, 0.42 * r);
      ctx.moveTo(0.62 * r, -0.42 * r); ctx.lineTo(0.62 * r, 0.42 * r);
      ctx.stroke();
    } else if (kind === 'si') {
      // Sistem Informasi interconnected hub
      ctx.strokeRect(-0.58 * r, -0.52 * r, 1.16 * r, 0.78 * r);
      ctx.beginPath();
      ctx.moveTo(-0.28 * r, 0.52 * r); ctx.lineTo(0.28 * r, 0.52 * r);
      ctx.moveTo(0, 0.26 * r); ctx.lineTo(0, 0.52 * r);
      ctx.stroke();
      ctx.fillRect(-0.36 * r, -0.28 * r, 0.28 * r, 0.34 * r);
      ctx.fillRect(0.08 * r, -0.14 * r, 0.28 * r, 0.20 * r);
    } else {
      // Ilmu Komputer code brackets </>
      ctx.beginPath();
      ctx.moveTo(-0.24 * r, -0.42 * r); ctx.lineTo(-0.64 * r, 0); ctx.lineTo(-0.24 * r, 0.42 * r);
      ctx.moveTo(0.24 * r, -0.42 * r); ctx.lineTo(0.64 * r, 0); ctx.lineTo(0.24 * r, 0.42 * r);
      ctx.moveTo(0.10 * r, -0.48 * r); ctx.lineTo(-0.10 * r, 0.48 * r);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Celebratory geometric confetti sparks (deterministic!)
  const CONFETTI = (() => {
    const r = mulberry32(77301);
    const cols = [C.gold, C.crimsonBright, C.cyan, C.sky, C.greenBright, C.white];
    return Array.from({ length: 72 }, () => ({
      x: r(),
      y: r(),
      vx: (r() - 0.5) * 0.14,
      vy: 0.06 + r() * 0.14,
      rot: r() * Math.PI * 2,
      vrot: (r() - 0.5) * 4.5,
      w: 8 + r() * 14,
      h: 4 + r() * 8,
      shape: r() < 0.45 ? 'rect' : r() < 0.8 ? 'dot' : 'plus',
      col: cols[Math.floor(r() * cols.length)],
      phase: r() * Math.PI * 2,
    }));
  })();

  function drawCelebrationConfetti(ctx, W, H, lt, alpha = 1.0) {
    if (alpha <= 0.01) return;
    ctx.save();
    for (const c of CONFETTI) {
      const px = ((c.x + c.vx * lt + Math.sin(lt * 1.8 + c.phase) * 0.025) % 1 + 1) % 1 * W;
      const py = ((c.y + c.vy * lt) % 1 + 1) % 1 * H;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(c.rot + c.vrot * lt);
      ctx.fillStyle = c.col;
      ctx.strokeStyle = c.col;
      ctx.globalAlpha = alpha * (0.45 + 0.45 * Math.abs(Math.sin(lt * 2.5 + c.phase)));
      if (c.shape === 'rect') {
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      } else if (c.shape === 'dot') {
        ctx.beginPath(); ctx.arc(0, 0, c.h * 0.65, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-c.h, 0); ctx.lineTo(c.h, 0);
        ctx.moveTo(0, -c.h); ctx.lineTo(0, c.h);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ==================== LOGO SHARD SAMPLER (FOR 3D EXPLODE -> MAGNETIC REASSEMBLY!) ====================
  function sampleLogoShards(img, gridCols, gridRows, seed) {
    const tmp = document.createElement('canvas');
    tmp.width = gridCols;
    tmp.height = gridRows;
    const tctx = tmp.getContext('2d');
    tctx.drawImage(img, 0, 0, gridCols, gridRows);
    const data = tctx.getImageData(0, 0, gridCols, gridRows).data;
    const r = mulberry32(seed);
    const shards = [];
    for (let y = 0; y < gridRows; y++) {
      for (let x = 0; x < gridCols; x++) {
        const idx = (y * gridCols + x) * 4;
        const a = data[idx + 3];
        if (a < 85) continue;
        const nx = (x + 0.5) / gridCols - 0.5; // -0.5 .. +0.5
        const ny = (y + 0.5) / gridRows - 0.5;
        const angle = Math.atan2(ny, nx) + (r() - 0.5) * 0.9;
        const dist = 0.25 + Math.hypot(nx, ny) * 1.8 + r() * 1.1;
        shards.push({
          nx, ny,
          r: data[idx], g: data[idx + 1], b: data[idx + 2],
          col: `rgb(${data[idx]},${data[idx + 1]},${data[idx + 2]})`,
          // 3D explosion vector
          ex: Math.cos(angle) * dist * 1.45,
          ey: Math.sin(angle) * dist * 1.35 + (r() - 0.5) * 0.6,
          ez: (r() - 0.32) * 3.4,
          spin: (r() - 0.5) * 12.0,
          swirl: (r() < 0.5 ? 1 : -1) * (1.2 + r() * 2.2),
          delay: r() * 0.26,
          sizeMul: 0.85 + r() * 0.55,
          shape: r() < 0.6 ? 0 : 1, // square tile or diamond shard
        });
      }
    }
    return shards;
  }

  // ==================== MAIN V2 ENGINE ====================
  class MotionEngineV2 {
    constructor(canvas, assets, opts = {}) {
      this.mode = opts.mode === 'portrait' ? 'portrait' : 'landscape';
      this.isPortrait = this.mode === 'portrait';
      this.W = this.isPortrait ? 1080 : 1920;
      this.H = this.isPortrait ? 1920 : 1080;
      this.canvas = canvas;
      this.canvas.width = this.W;
      this.canvas.height = this.H;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.highQuality = opts.highQuality !== false;
      this.assets = assets;

      // Offscreen buffers
      this.sceneBuf = this._makeBuf(this.W, this.H);
      this.accumBuf = this._makeBuf(this.W, this.H);
      this.bloomBuf = this._makeBuf(this.W / 4, this.H / 4);
      this.prismBufs = Array.from({ length: 5 }, () => this._makeBuf(this.W, this.H));
      this.grainTile = this._makeGrainTile(256);

      // Pre-sample BOTH UIM Logos into crisp color-accurate 3D shard galaxies!
      this.sealShards = assets.logoSeal ? sampleLogoShards(assets.logoSeal, 30, 30, 10293) : [];
      this.wordmarkShards = assets.logoWordmarkNavy ? sampleLogoShards(assets.logoWordmarkNavy, 42, 24, 55821) : [];

      // Precompute 3D Neural Network topology (4 layers, deterministic)
      this.nnLayers = this._buildNeuralNet();
    }

    _makeBuf(w, h) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
    }

    _makeGrainTile(size) {
      const c = this._makeBuf(size, size);
      const gctx = c.getContext('2d');
      const img = gctx.createImageData(size, size);
      const r = mulberry32(202699);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(r() * 255);
        img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      gctx.putImageData(img, 0, 0);
      return c;
    }

    _buildNeuralNet() {
      const counts = [4, 6, 6, 4];
      const layers = counts.map((cnt, li) =>
        Array.from({ length: cnt }, (_, ni) => ({
          u: li / (counts.length - 1) - 0.5,
          v: (ni / Math.max(1, cnt - 1)) - 0.5,
          phase: li * 1.3 + ni * 0.77,
        }))
      );
      return layers;
    }

    // ==================== ACT 0: SUNNY FLAME-SPARK IGNITION (0.00 - 0.50s) ====================
    _drawAct0(ctx, t) {
      const { W, H, isPortrait } = this;
      const p = ease.expoOut(invLerp(0.0, 0.48, t));

      // Clean bright daylight sky-tinted chalk backdrop
      const bg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, Math.max(W, H) * 0.72);
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(0.55, '#EEF5FF');
      bg.addColorStop(1, '#D8E9FF');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      drawGrid(ctx, W, H, C.cobalt, 0.065 * p, isPortrait ? 90 : 110);

      // Concentric joyful rings expanding in UIM brand colors!
      const ringSpecs = [
        { delay: 0.00, col: C.cobalt, maxR: isPortrait ? 640 : 760, lw: 6 },
        { delay: 0.07, col: C.gold,   maxR: isPortrait ? 520 : 620, lw: 4 },
        { delay: 0.14, col: C.crimson,maxR: isPortrait ? 390 : 460, lw: 3 },
      ];
      for (const rs of ringSpecs) {
        const rp = ease.expoOut(invLerp(rs.delay, 0.48, t));
        if (rp <= 0.01) continue;
        ctx.save();
        ctx.strokeStyle = rs.col;
        ctx.lineWidth = rs.lw * (1.2 - rp * 0.6);
        ctx.globalAlpha = (1 - rp * 0.55);
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, rp * rs.maxR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Bouncing UIM Crimson Flame Orb + Seal Teaser Pop!
      const pop = ease.elasticPop(invLerp(0.02, 0.42, t));
      const orbR = (isPortrait ? 86 : 74) * pop;
      ctx.save();
      ctx.translate(W / 2, H / 2 - (isPortrait ? 40 : 0));
      // Soft ambient shadow
      ctx.fillStyle = 'rgba(214, 31, 38, 0.18)';
      ctx.beginPath(); ctx.arc(0, 12, orbR * 1.15, 0, Math.PI * 2); ctx.fill();
      // Main UIM flame teardrop shape
      ctx.fillStyle = C.crimson;
      ctx.beginPath();
      ctx.arc(0, 0, orbR, 0, Math.PI * 2);
      ctx.fill();
      // Crisp white inner spark
      ctx.fillStyle = C.white;
      ctx.beginPath();
      ctx.arc(-orbR * 0.25, -orbR * 0.25, orbR * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Format-specific opening hook line
      const txtP = ease.expoOut(invLerp(0.14, 0.46, t));
      ctx.save();
      ctx.globalAlpha = txtP;
      ctx.textBaseline = 'middle';
      if (isPortrait) {
        // Reels/WA thumb-stopping hook!
        const pw = 620, ph = 66;
        drawRoundedRect(ctx, W / 2 - pw / 2, H / 2 + 115, pw, ph, 33);
        ctx.fillStyle = C.navy;
        ctx.fill();
        ctx.font = `26px ${F.bold}`;
        ctx.fillStyle = C.gold;
        drawTrackedText(ctx, 'SIAP JADI TECH LEADER?', W / 2, H / 2 + 148, 5);

        ctx.font = `20px ${F.mono}`;
        ctx.fillStyle = C.cobalt;
        drawTrackedText(ctx, 'UIM CIREBON // PRODI INFORMATIKA', W / 2, H / 2 - 210, 4);
      } else {
        ctx.font = `24px ${F.mono}`;
        ctx.fillStyle = C.navy;
        drawTrackedText(ctx, 'UNIVERSITAS INSAN MAHARDIKA  //  INFORMATIKA', W / 2, H / 2 + 135, 7);
      }
      ctx.restore();
    }

    // ==================== ACT 1: "AYO KULIAH!" + CAMPUS REVEAL #1 (0.50 - 2.25s) ====================
    _drawAct1(ctx, t) {
      const { W, H, isPortrait, assets } = this;
      const lt = t - 0.50; // 0.00 -> 1.75s
      const enter = ease.expoOut(invLerp(0.0, 0.38, lt));
      const exitWipe = ease.expoIn(invLerp(1.52, 1.75, lt));

      // Sunny daylight chalk background
      ctx.fillStyle = C.chalk;
      ctx.fillRect(0, 0, W, H);
      drawGrid(ctx, W, H, C.cobalt, 0.06, isPortrait ? 90 : 110, lt * 35, 0);

      if (!isPortrait) {
        // ---------- 16:9 YOUTUBE LANDSCAPE: DIAGONAL ARCHITECTURAL SPLIT ----------
        // Right 52%: Angled dynamic window showing Gedung Kampus UIM (Horizontal)!
        ctx.save();
        const slideInX = (1 - enter) * 520;
        ctx.beginPath();
        ctx.moveTo(W * 0.50 + slideInX, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, H);
        ctx.lineTo(W * 0.42 + slideInX, H);
        ctx.closePath();
        ctx.clip();

        drawImageCover(ctx, assets.kampusHoriz, W * 0.40, 0, W * 0.62, H, 1.04 + lt * 0.045, 0.52, 0.46);

        // Fresh blue-sky luminous tint overlay on bottom edge for badge readability
        const og = ctx.createLinearGradient(0, H * 0.68, 0, H);
        og.addColorStop(0, 'rgba(5, 38, 94, 0)');
        og.addColorStop(1, 'rgba(5, 38, 94, 0.72)');
        ctx.fillStyle = og;
        ctx.fillRect(W * 0.40, H * 0.68, W * 0.62, H * 0.32);
        ctx.restore();

        // Bold Gold & Crimson diagonal architectural accent stripes along split edge!
        ctx.save();
        const sxTop = W * 0.50 + (1 - enter) * 520;
        const sxBot = W * 0.42 + (1 - enter) * 520;
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(sxTop, -10); ctx.lineTo(sxBot, H + 10); ctx.stroke();
        ctx.strokeStyle = C.crimson;
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(sxTop - 16, -10); ctx.lineTo(sxBot - 16, H + 10); ctx.stroke();
        ctx.restore();

        // Campus floating location badge (bottom-right)
        const bp = ease.backOut(invLerp(0.28, 0.72, lt), 1.4);
        ctx.save();
        ctx.translate(W - 440, H - 108);
        ctx.scale(bp, bp);
        drawRoundedRect(ctx, 0, 0, 380, 58, 29);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
        ctx.fillStyle = C.crimson;
        ctx.beginPath(); ctx.arc(32, 29, 9, 0, Math.PI * 2); ctx.fill();
        ctx.font = `20px ${F.bold}`;
        ctx.fillStyle = C.navy;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, 'KAMPUS UIM • CIREBON', 206, 30, 3);
        ctx.restore();

        // Left 46%: Joyful Kinetic Typography "AYO KULIAH!"
        const punch = 1 + 0.045 * impactDecay(t, 0.50, 10) + 0.035 * impactDecay(t, 1.50, 10);
        ctx.save();
        ctx.translate(88, 0);

        // Top cheerful tag pill (auto-sized with generous padding!)
        const tagP = ease.backOut(invLerp(0.08, 0.45, lt), 1.4);
        ctx.save();
        ctx.globalAlpha = clamp(tagP);
        ctx.font = `19px ${F.bold}`;
        const tagTxt = '▶  SAATNYA MULAI MASA DEPANMU';
        const tagW = measureTrackedWidth(ctx, tagTxt, 2) + 64;
        drawRoundedRect(ctx, 0, 212, tagW, 52, 26);
        ctx.fillStyle = C.cobalt;
        ctx.fill();
        ctx.fillStyle = C.white;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, tagTxt, tagW / 2, 239, 2);
        ctx.restore();

        // Massive "AYO" + "KULIAH!"
        ctx.save();
        ctx.translate(0, 0);
        drawClippedWord(ctx, 'AYO', 0, 390, 210 * punch, F.ultra, C.navy, invLerp(0.0, 0.35, lt), {
          tracking: 10, stagger: 0.07, rise: 240, align: 'left',
        });
        drawClippedWord(ctx, 'KULIAH', 0, 590, 178 * punch, F.ultra, C.cobalt, invLerp(0.18, 0.58, lt), {
          tracking: 6, stagger: 0.055, rise: 220, align: 'left',
        });
        ctx.restore();

        // Bright Sunlit Gold kinetic underline
        const ulP = ease.expoOut(invLerp(0.38, 0.82, lt));
        ctx.fillStyle = C.gold;
        ctx.fillRect(0, 694, 650 * ulP, 12);

        // Welcoming sub-copy
        const subP = ease.expoOut(invLerp(0.45, 0.92, lt));
        ctx.globalAlpha = subP;
        ctx.font = `28px ${F.bold}`;
        ctx.fillStyle = C.navy;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, 'KAMPUS MODERN, KREATIF & INOVATIF', 0, 756, 3, 'left');
        ctx.font = `20px ${F.mono}`;
        ctx.fillStyle = C.crimson;
        drawTrackedText(ctx, 'PRODI INFORMATIKA // FAKULTAS TEKNIK', 0, 804, 3, 'left');

        // Mini UIM Seal stamp (top-left) showing white circular seal early!
        if (assets.logoSeal) {
          const sp = ease.backOut(invLerp(0.22, 0.65, lt), 1.5);
          ctx.save();
          ctx.translate(48, 108);
          ctx.scale(sp, sp);
          ctx.shadowColor = 'rgba(5, 38, 94, 0.18)';
          ctx.shadowBlur = 16;
          ctx.drawImage(assets.logoSeal, -48, -48, 96, 96);
          ctx.restore();
        }
        ctx.restore();
      } else {
        // ---------- 9:16 SOCIAL PORTRAIT: REELS / WA STATUS VERTICAL STORY ----------
        // Top-safe floating UIM header bar (y=130)
        const headP = ease.expoOut(invLerp(0.05, 0.40, lt));
        ctx.save();
        ctx.globalAlpha = headP;
        if (assets.logoSeal) {
          ctx.drawImage(assets.logoSeal, 74, 118, 86, 86);
        }
        ctx.font = `24px ${F.bold}`;
        ctx.fillStyle = C.navy;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, 'UNIVERSITAS INSAN MAHARDIKA', 180, 146, 2, 'left');
        ctx.font = `18px ${F.mono}`;
        ctx.fillStyle = C.cobalt;
        drawTrackedText(ctx, 'PRODI INFORMATIKA • CIREBON', 180, 180, 2, 'left');
        ctx.restore();

        // Upper-mid Rounded Campus Card featuring CORRECTED Foto Kampus 2!
        const cardY = 248 + (1 - enter) * 140;
        const cardW = W - 120;
        const cardH = 650;
        ctx.save();
        ctx.shadowColor = 'rgba(5, 38, 94, 0.22)';
        ctx.shadowBlur = 42;
        ctx.shadowOffsetY = 18;
        drawRoundedRect(ctx, 60, cardY, cardW, cardH, 40);
        ctx.fillStyle = C.navy;
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.clip();

        drawImageCover(ctx, assets.kampusDepan, 60, cardY, cardW, cardH, 1.08 + lt * 0.055, 0.50, 0.36);

        // Crisp subtle gradient at bottom of photo card for pill contrast
        const cg = ctx.createLinearGradient(0, cardY + cardH - 160, 0, cardY + cardH);
        cg.addColorStop(0, 'rgba(5, 38, 94, 0)');
        cg.addColorStop(1, 'rgba(5, 38, 94, 0.78)');
        ctx.fillStyle = cg;
        ctx.fillRect(60, cardY + cardH - 160, cardW, 160);

        // Location & Faculty sticker inside card
        ctx.fillStyle = C.gold;
        drawRoundedRect(ctx, 94, cardY + cardH - 86, 480, 52, 26);
        ctx.fill();
        ctx.font = `21px ${F.bold}`;
        ctx.fillStyle = C.navy;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, '◆  KAMPUS 2 • FAKULTAS TEKNIK', 334, cardY + cardH - 59, 2);
        ctx.restore();

        // Crisp gold border stroke around photo card
        ctx.save();
        drawRoundedRect(ctx, 60, cardY, cardW, cardH, 40);
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.restore();

        // Lower half: Giant Bouncy Vertical CTA Typography "AYO KULIAH!"
        const punch = 1 + 0.045 * impactDecay(t, 0.50, 10) + 0.035 * impactDecay(t, 1.50, 10);
        const pillP = ease.backOut(invLerp(0.10, 0.48, lt), 1.4);
        ctx.save();
        ctx.globalAlpha = clamp(pillP);
        ctx.font = `23px ${F.bold}`;
        const pTxt = '★  MASA DEPANMU DIMULAI DI SINI';
        const pW = measureTrackedWidth(ctx, pTxt, 2.5) + 72;
        drawRoundedRect(ctx, W / 2 - pW / 2, 962, pW, 60, 30);
        ctx.fillStyle = C.crimson;
        ctx.fill();
        ctx.fillStyle = C.white;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, pTxt, W / 2, 993, 2.5);
        ctx.restore();

        drawClippedWord(ctx, 'AYO', W / 2, 1170, 240 * punch, F.ultra, C.navy, invLerp(0.0, 0.36, lt), {
          tracking: 16, stagger: 0.07, rise: 260,
        });
        drawClippedWord(ctx, 'KULIAH!', W / 2, 1385, 196 * punch, F.ultra, C.cobalt, invLerp(0.18, 0.56, lt), {
          tracking: 8, stagger: 0.055, rise: 230,
        });

        // Sunlit gold bar + inviting tagline cleanly above IG/WA bottom safe zone (y < 1680)
        const ulP = ease.expoOut(invLerp(0.40, 0.85, lt));
        ctx.fillStyle = C.gold;
        ctx.fillRect(W / 2 - 360 * ulP, 1502, 720 * ulP, 12);

        ctx.save();
        ctx.globalAlpha = ulP;
        ctx.font = `30px ${F.bold}`;
        ctx.fillStyle = C.navy;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, 'KULIAH SERU • KAMPUS MODERN • SIAP KERJA', W / 2, 1572, 2);
        ctx.restore();
      }

      // Celebratory confetti overlay
      drawCelebrationConfetti(ctx, W, H, lt, 0.65 * enter);

      // Wipe transition into Act 2 Navy Tech World (last 0.23s)
      if (exitWipe > 0.001) {
        ctx.fillStyle = C.navyDeep;
        if (isPortrait) {
          ctx.fillRect(0, H * (1 - exitWipe), W, H * exitWipe + 2);
        } else {
          ctx.fillRect(W * (1 - exitWipe), 0, W * exitWipe + 2, H);
        }
      }
    }

    // ==================== ACT 2: "INFORMATIKA" — AI, ML, BIG DATA, SI, CS (2.25 - 5.25s) ====================
    _drawAct2(ctx, t) {
      const { W, H, isPortrait } = this;
      const lt = t - 2.25; // 0.00 -> 3.00s
      const enter = ease.expoOut(invLerp(0.0, 0.42, lt));
      const dashP = ease.expoOut(invLerp(0.65, 1.35, lt));
      const diveP = ease.expoIn(invLerp(2.45, 3.00, lt));

      // Vibrant luminous UIM Tech Cobalt-Navy gradient (modern & energetic, never gloomy!)
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.82);
      bg.addColorStop(0, '#0E48A8');
      bg.addColorStop(0.55, '#07245C');
      bg.addColorStop(1, '#041230');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      drawGrid(ctx, W, H, C.cyan, 0.08 * (1 - diveP * 0.7), isPortrait ? 84 : 100, -lt * 38, lt * 18);

      // Subtle floating binary / data stream telemetry columns in background
      ctx.save();
      ctx.font = `16px ${F.mono}`;
      ctx.fillStyle = C.cyan;
      const cols = isPortrait ? 9 : 16;
      for (let i = 0; i < cols; i++) {
        const cx = ((i + 0.5) / cols) * W;
        const speed = 110 + (i % 4) * 55;
        const sy = ((lt * speed + i * 190) % (H + 220)) - 110;
        ctx.globalAlpha = 0.14 * (1 - diveP);
        ctx.fillText(i % 2 === 0 ? '01101' : 'AI::99', cx, sy);
        ctx.fillText(i % 3 === 0 ? 'DATA' : 'ML++', cx, sy + 28);
      }
      ctx.restore();

      const disciplines = [
        { icon: 'cs',   label: 'ILMU KOMPUTER',       sub: 'Algorithms & Software', col: C.skyLight },
        { icon: 'si',   label: 'SISTEM INFORMASI',    sub: 'Enterprise & Cloud',    col: C.gold },
        { icon: 'ai',   label: isPortrait ? 'ARTIFICIAL INTELLIGENCE' : 'AI & GEN-AI', sub: 'Neural & Deep Tech', col: C.cyan },
        { icon: 'ml',   label: 'MACHINE LEARNING',    sub: 'Deep Predictive Models',col: '#FF7B54' },
        { icon: 'data', label: 'BIG DATA ANALYTICS',  sub: 'Real-Time Intelligence',col: C.greenBright },
      ];

      ctx.save();
      // Zoom smoothly into AI core during final 0.55s Portal Dive!
      if (diveP > 0.001) {
        ctx.translate(W / 2, H / 2);
        const z = 1 + diveP * 2.8;
        ctx.scale(z, z);
        ctx.translate(-W / 2, -H / 2);
      }

      if (!isPortrait) {
        // ---------- 16:9 YOUTUBE LANDSCAPE: WIDE AI / BIG DATA COMMAND SHOWCASE ----------
        // Top Header: Monumental "INFORMATIKA"
        const punch = 1 + 0.035 * impactDecay(t, 2.25, 10) + 0.03 * impactDecay(t, 3.00, 10);
        ctx.save();
        ctx.translate(W / 2, 168);
        ctx.scale(punch, punch);
        const ig = ctx.createLinearGradient(-680, 0, 680, 0);
        ig.addColorStop(0, C.white);
        ig.addColorStop(0.5, '#C8FFF8');
        ig.addColorStop(1, C.gold);
        drawClippedWord(ctx, 'INFORMATIKA', 0, 0, 146, F.ultra, ig, invLerp(0.0, 0.42, lt), {
          tracking: 12, stagger: 0.03, rise: 170,
        });
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = enter;
        ctx.font = `20px ${F.mono}`;
        ctx.fillStyle = C.cyan;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, 'TEKNOLOGI MASA DEPAN  •  KREATIVITAS TANPA BATAS', W / 2, 72, 6);
        ctx.restore();

        // 3-Column Interactive Tech Showcase (Left: Live Python AI Code | Center: Live Neural Net | Right: Big Data Analytics!)
        const panelY = 278, panelH = 490;

        // 1) LEFT PANEL: Live AI / ML Python Code Terminal
        const p1 = ease.backOut(invLerp(0.28, 0.85, lt), 1.2);
        this._drawCodeTerminal(ctx, 84, panelY, 470, panelH, lt, p1);

        // 2) CENTER PANEL: Live Animated Multi-Layer Neural Network (AI Core!)
        const p2 = ease.backOut(invLerp(0.38, 0.98, lt), 1.2);
        this._drawNeuralNetPanel(ctx, 590, panelY, 740, panelH, lt, p2);

        // 3) RIGHT PANEL: Live Big Data Real-Time Analytics & ML Accuracy Chart
        const p3 = ease.backOut(invLerp(0.48, 1.08, lt), 1.2);
        this._drawBigDataPanel(ctx, 1366, panelY, 470, panelH, lt, p3);

        // Bottom 5 Tech Discipline Pills arrayed cleanly edge-to-edge!
        const pillW = 336, pillH = 104, gap = 22;
        const startX = (W - (pillW * 5 + gap * 4)) / 2;
        const pillY = 826;
        for (let i = 0; i < disciplines.length; i++) {
          const d = disciplines[i];
          const dp = ease.backOut(invLerp(0.60 + i * 0.14, 1.08 + i * 0.14, lt), 1.4);
          if (dp <= 0.01) continue;
          const x = startX + i * (pillW + gap);
          ctx.save();
          ctx.translate(x + pillW / 2, pillY + pillH / 2 + (1 - dp) * 60);
          ctx.scale(dp, dp);
          drawRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, 20);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
          ctx.fill();
          ctx.strokeStyle = d.col;
          ctx.lineWidth = 2.5;
          ctx.stroke();

          drawTechIcon(ctx, d.icon, -pillW / 2 + 46, 0, 24, d.col);
          ctx.textBaseline = 'middle';
          ctx.font = `20px ${F.bold}`;
          ctx.fillStyle = C.white;
          drawTrackedText(ctx, d.label, -pillW / 2 + 86, -13, 1, 'left');
          ctx.font = `14px ${F.mono}`;
          ctx.fillStyle = d.col;
          drawTrackedText(ctx, d.sub, -pillW / 2 + 86, 17, 1, 'left');
          ctx.restore();
        }
      } else {
        // ---------- 9:16 SOCIAL PORTRAIT: VERTICAL MOBILE TECH DASHBOARD ----------
        ctx.save();
        ctx.globalAlpha = enter;
        ctx.font = `20px ${F.mono}`;
        ctx.fillStyle = C.cyan;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, '02 // PRODI UNGGULAN', W / 2, 148, 5);
        ctx.restore();

        const ig = ctx.createLinearGradient(80, 0, W - 80, 0);
        ig.addColorStop(0, C.white);
        ig.addColorStop(0.55, '#B8FFF7');
        ig.addColorStop(1, C.gold);
        drawClippedWord(ctx, 'INFORMATIKA', W / 2, 244, 118, F.ultra, ig, invLerp(0.0, 0.40, lt), {
          tracking: 5, stagger: 0.03, rise: 140,
        });

        // Upper-Center: Live Neural Network Showcase Panel
        const pNN = ease.backOut(invLerp(0.22, 0.80, lt), 1.2);
        this._drawNeuralNetPanel(ctx, 64, 344, W - 128, 430, lt, pNN);

        // Mid-Row: Side-by-Side Live Python AI Code + Big Data Analytics Mini-Widgets!
        const pMini = ease.backOut(invLerp(0.45, 1.00, lt), 1.2);
        this._drawCodeTerminal(ctx, 64, 804, 462, 330, lt, pMini, true);
        this._drawBigDataPanel(ctx, 554, 804, 462, 330, lt, pMini, true);

        // Lower Mobile-Native Glass Discipline Stack (5 crisp cards safely above y=1700!)
        const cardW = W - 128, cardH = 88, gapY = 16;
        const startY = 1170;
        for (let i = 0; i < disciplines.length; i++) {
          const d = disciplines[i];
          const dp = ease.backOut(invLerp(0.60 + i * 0.14, 1.04 + i * 0.14, lt), 1.35);
          if (dp <= 0.01) continue;
          const y = startY + i * (cardH + gapY);
          const slideX = (1 - dp) * (i % 2 === 0 ? -240 : 240);
          ctx.save();
          ctx.translate(slideX, 0);
          ctx.globalAlpha = clamp(dp * 1.4);
          drawRoundedRect(ctx, 64, y, cardW, cardH, 22);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
          ctx.fill();
          ctx.strokeStyle = d.col;
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Colored icon pill
          drawRoundedRect(ctx, 84, y + 14, 60, 60, 16);
          ctx.fillStyle = 'rgba(4, 18, 48, 0.65)';
          ctx.fill();
          drawTechIcon(ctx, d.icon, 114, y + 44, 21, d.col);

          ctx.textBaseline = 'middle';
          ctx.font = `28px ${F.bold}`;
          ctx.fillStyle = C.white;
          drawTrackedText(ctx, d.label, 168, y + 34, 2, 'left');
          ctx.font = `18px ${F.mono}`;
          ctx.fillStyle = d.col;
          drawTrackedText(ctx, d.sub, 168, y + 66, 2, 'left');

          // Active telemetry dot on right
          ctx.fillStyle = d.col;
          ctx.beginPath(); ctx.arc(W - 108, y + 44, 7, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }

      ctx.restore();

      // Daylight White Radial Portal Bloom into Campus Showcase (last 0.42s)
      const portal = ease.expoIn(invLerp(2.58, 2.98, lt));
      if (portal > 0.001) {
        ctx.save();
        ctx.fillStyle = C.white;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, portal * Math.hypot(W, H) * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawCodeTerminal(ctx, x, y, w, h, lt, p, compact = false) {
      if (p <= 0.01) return;
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(p, p);
      ctx.translate(-w / 2, -h / 2);

      drawRoundedRect(ctx, 0, 0, w, h, 24);
      ctx.fillStyle = 'rgba(4, 16, 42, 0.86)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 217, 192, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Window traffic dots
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = [C.crimsonBright, C.gold, C.greenBright][i];
        ctx.beginPath(); ctx.arc(28 + i * 22, 28, 6.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = `${compact ? 13 : 15}px ${F.mono}`;
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, 'uim_ai_lab.py', w - 22, 28, 1, 'right');

      ctx.strokeStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(w, 54); ctx.stroke();

      // Live typing Python AI & Big Data lines!
      const lines = compact
        ? [
            { t: 'import uim_ai as ai', c: C.cyan },
            { t: 'data = load("big_data")', c: C.white },
            { t: 'model = ai.DeepNet()', c: C.gold },
            { t: 'model.fit(data, epochs=99)', c: C.skyLight },
            { t: '>> accuracy: 99.4% OK', c: C.greenBright },
            { t: '>> deploy("FUTURE")', c: C.gold },
          ]
        : [
            { t: '# UIM Informatics AI Lab', c: 'rgba(255,255,255,0.45)' },
            { t: 'import torch, big_data', c: C.cyan },
            { t: 'from uim import Innovation', c: C.skyLight },
            { t: '', c: C.white },
            { t: 'net = NeuralEngine(layers=64)', c: C.white },
            { t: 'net.train(stream="BigData")', c: C.gold },
            { t: 'score = net.predict("FUTURE")', c: C.white },
            { t: '', c: C.white },
            { t: '>> ML Accuracy : 99.42%', c: C.greenBright },
            { t: '>> Status      : TETAP BEDA', c: C.gold },
          ];

      const totalChars = Math.floor(lt * 75);
      let used = 0;
      const lineH = compact ? 38 : 39;
      ctx.font = `${compact ? 17 : 19}px ${F.mono}`;
      ctx.textAlign = 'left';
      for (let i = 0; i < lines.length; i++) {
        const str = lines[i].t;
        const showN = clamp(totalChars - used, 0, str.length);
        used += str.length + 3;
        const partial = str.slice(0, showN);
        ctx.fillStyle = lines[i].c;
        ctx.fillText(partial, 24, 86 + i * lineH);
        if (showN > 0 && showN < str.length) {
          const cw = ctx.measureText(partial).width;
          ctx.fillStyle = C.cyan;
          ctx.fillRect(26 + cw, 74 + i * lineH, 10, 22);
        }
      }
      ctx.restore();
    }

    _drawNeuralNetPanel(ctx, x, y, w, h, lt, p) {
      if (p <= 0.01) return;
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(p, p);
      ctx.translate(-w / 2, -h / 2);

      drawRoundedRect(ctx, 0, 0, w, h, 26);
      ctx.fillStyle = 'rgba(6, 26, 68, 0.78)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(91, 182, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Header tag
      ctx.font = `16px ${F.mono}`;
      ctx.fillStyle = C.cyan;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, 'LIVE NEURAL NETWORK // DEEP LEARNING ENGINE', w / 2, 34, 3);

      // Compute node positions inside panel
      const padX = w * 0.14, padY = h * 0.21;
      const usableW = w - padX * 2, usableH = h - padY * 1.8;
      const coords = this.nnLayers.map((layer) =>
        layer.map((node) => ({
          x: w / 2 + node.u * usableW,
          y: h * 0.54 + node.v * usableH + Math.sin(lt * 2.2 + node.phase) * 7,
          phase: node.phase,
        }))
      );

      // Draw synaptic edges + animated golden/cyan data impulses flowing left -> right!
      for (let li = 0; li < coords.length - 1; li++) {
        for (let i = 0; i < coords[li].length; i++) {
          for (let j = 0; j < coords[li + 1].length; j++) {
            const a = coords[li][i];
            const b = coords[li + 1][j];
            const wave = 0.5 + 0.5 * Math.sin(lt * 4.5 - li * 1.1 + i * 0.6 + j * 0.5);
            ctx.strokeStyle = wave > 0.65 ? C.cyan : C.sky;
            ctx.globalAlpha = 0.14 + wave * 0.34;
            ctx.lineWidth = 1.2 + wave * 1.4;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();

            // Traveling activation spark on selected edges
            if ((i + j) % 2 === 0) {
              const u = ((lt * 1.35 + i * 0.23 + j * 0.31 + li * 0.4) % 1);
              const px = lerp(a.x, b.x, u);
              const py = lerp(a.y, b.y, u);
              ctx.fillStyle = (li + i) % 2 === 0 ? C.gold : C.cyan;
              ctx.globalAlpha = 0.92;
              ctx.beginPath(); ctx.arc(px, py, 4.2, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
      }

      // Draw glowing neural nodes
      ctx.globalAlpha = 1;
      for (let li = 0; li < coords.length; li++) {
        const col = [C.skyLight, C.cyan, C.gold, C.crimsonBright][li];
        for (const nd of coords[li]) {
          const pulse = 1 + 0.2 * Math.sin(lt * 5.2 + nd.phase);
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.25;
          ctx.beginPath(); ctx.arc(nd.x, nd.y, 18 * pulse, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
          ctx.beginPath(); ctx.arc(nd.x, nd.y, 9.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = C.white;
          ctx.beginPath(); ctx.arc(nd.x, nd.y, 4, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Bottom labels: INPUT -> HIDDEN -> AI CORE -> OUTPUT
      const lbls = ['INPUT', 'ML LAYER', 'BIG DATA', 'INSIGHT'];
      ctx.font = `14px ${F.mono}`;
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      for (let li = 0; li < 4; li++) {
        drawTrackedText(ctx, lbls[li], coords[li][0].x, h - 28, 2);
      }
      ctx.restore();
    }

    _drawBigDataPanel(ctx, x, y, w, h, lt, p, compact = false) {
      if (p <= 0.01) return;
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(p, p);
      ctx.translate(-w / 2, -h / 2);

      drawRoundedRect(ctx, 0, 0, w, h, 24);
      ctx.fillStyle = 'rgba(4, 16, 42, 0.86)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 198, 41, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = `${compact ? 14 : 16}px ${F.mono}`;
      ctx.fillStyle = C.gold;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, 'BIG DATA & ML TELEMETRY', w / 2, 32, 2);

      // Animated live streaming Big Data Bars
      const barCount = compact ? 9 : 11;
      const bw = (w - 64) / barCount;
      const baseY = h * 0.64;
      const maxBarH = h * 0.42;
      for (let i = 0; i < barCount; i++) {
        const val = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(lt * 4.2 + i * 0.65) * Math.cos(lt * 1.9 + i * 0.3));
        const bh = val * maxBarH;
        const bx = 32 + i * bw + 4;
        const bg = ctx.createLinearGradient(0, baseY - bh, 0, baseY);
        bg.addColorStop(0, i % 3 === 0 ? C.gold : C.cyan);
        bg.addColorStop(1, C.cobalt);
        drawRoundedRect(ctx, bx, baseY - bh, bw - 8, bh, 5);
        ctx.fillStyle = bg;
        ctx.fill();
      }

      // Animated smooth ML Prediction Waveform below bars
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      const waveY = h * 0.80;
      for (let s = 0; s <= 40; s++) {
        const u = s / 40;
        const wx = 30 + u * (w - 60);
        const wy = waveY + Math.sin(u * 10 - lt * 6.5) * 18 * Math.sin(u * Math.PI);
        if (s === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      // Live throughput metric
      const tb = (12.4 + lt * 4.8).toFixed(1);
      ctx.font = `${compact ? 15 : 17}px ${F.bold}`;
      ctx.fillStyle = C.white;
      drawTrackedText(ctx, `THROUGHPUT: ${tb} TB/S  •  99.4% ACC`, w / 2, h - 26, 1.5);
      ctx.restore();
    }

    // ==================== ACT 3: CAMPUS SHOWCASE × UIM (5.25 - 7.25s) ====================
    _drawAct3(ctx, t) {
      const { W, H, isPortrait, assets } = this;
      const lt = t - 5.25; // 0.00 -> 2.00s
      const wipe = ease.cubicInOut(invLerp(0.92, 1.38, lt));

      // Layer A: Corrected Foto Kampus 2 (UNIVERSITAS INSAN MAHARDIKA yellow building sign!)
      ctx.save();
      drawImageCover(
        ctx,
        assets.kampusDepan,
        0, 0, W, H,
        isPortrait ? 1.05 + lt * 0.06 : 1.02 + lt * 0.05,
        0.50,
        isPortrait ? 0.36 : 0.42
      );
      ctx.restore();

      // Layer B: Diagonal glass-blade wipe revealing Gedung Kampus UIM (Horizontal Glass Reflection!)
      if (wipe > 0.001) {
        ctx.save();
        ctx.beginPath();
        if (!isPortrait) {
          const cutX = lerp(W + 260, -260, wipe);
          ctx.moveTo(cutX + 180, 0); ctx.lineTo(W + 400, 0);
          ctx.lineTo(W + 400, H); ctx.lineTo(cutX - 180, H);
        } else {
          const cutY = lerp(H + 260, -260, wipe);
          ctx.moveTo(0, cutY + 140); ctx.lineTo(W, cutY - 140);
          ctx.lineTo(W, H + 400); ctx.lineTo(0, H + 400);
        }
        ctx.closePath();
        ctx.clip();
        drawImageCover(
          ctx,
          assets.kampusHoriz,
          0, 0, W, H,
          1.06 + (lt - 1.0) * 0.05,
          isPortrait ? 0.50 : 0.52,
          0.45
        );
        ctx.restore();

        // Luminous Gold & White blade along diagonal transition seam
        if (wipe < 0.99) {
          ctx.save();
          ctx.strokeStyle = C.gold;
          ctx.lineWidth = 12;
          ctx.beginPath();
          if (!isPortrait) {
            const cutX = lerp(W + 260, -260, wipe);
            ctx.moveTo(cutX + 180, 0); ctx.lineTo(cutX - 180, H);
          } else {
            const cutY = lerp(H + 260, -260, wipe);
            ctx.moveTo(0, cutY + 140); ctx.lineTo(W, cutY - 140);
          }
          ctx.stroke();
          ctx.restore();
        }
      }

      // Clean luminous bottom scrim so editorial campus callout pops effortlessly without hiding the building sign!
      const scrimTop = isPortrait ? H * 0.62 : H * 0.64;
      const sg = ctx.createLinearGradient(0, scrimTop, 0, H);
      sg.addColorStop(0, 'rgba(4, 22, 56, 0)');
      sg.addColorStop(0.55, 'rgba(4, 22, 56, 0.72)');
      sg.addColorStop(1, 'rgba(4, 22, 56, 0.94)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, scrimTop, W, H - scrimTop);

      // Floating Top Campus Pill (respecting mobile safe-zone!)
      const pIn = ease.backOut(invLerp(0.08, 0.52, lt), 1.3);
      ctx.save();
      ctx.globalAlpha = clamp(pIn);
      const topY = isPortrait ? 148 : 66;
      const pw = isPortrait ? 640 : 540, ph = 56;
      drawRoundedRect(ctx, W / 2 - pw / 2, topY, pw, ph, 28);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      ctx.font = `20px ${F.bold}`;
      ctx.fillStyle = C.navy;
      ctx.textBaseline = 'middle';
      const camLbl = wipe < 0.5 ? '🏛  KAMPUS 2 • FAKULTAS TEKNIK UIM' : '✨  SMART CAMPUS • CIREBON';
      drawTrackedText(ctx, camLbl.replace(/^[^\w]+/, '★  '), W / 2, topY + 29, 3);
      ctx.restore();

      // Bottom Hero Banner: "DI UNIVERSITAS INSAN MAHARDIKA"
      const bY = isPortrait ? 1445 : 886;
      ctx.save();
      const diP = ease.backOut(invLerp(0.14, 0.58, lt), 1.4);
      ctx.translate(W / 2, bY + (1 - diP) * 60);
      ctx.globalAlpha = clamp(diP);

      // Sunlit gold "DI" badge
      const badgeW = isPortrait ? 190 : 160, badgeH = 48;
      drawRoundedRect(ctx, -badgeW / 2, -96, badgeW, badgeH, 24);
      ctx.fillStyle = C.gold;
      ctx.fill();
      ctx.font = `24px ${F.ultra}`;
      ctx.fillStyle = C.navy;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, 'DI', 0, -71, 6);

      if (!isPortrait) {
        ctx.font = `82px ${F.ultra}`;
        ctx.fillStyle = C.white;
        drawTrackedText(ctx, 'UNIVERSITAS INSAN MAHARDIKA', 0, 2, 5);
        ctx.font = `22px ${F.mono}`;
        ctx.fillStyle = C.cyan;
        drawTrackedText(ctx, 'CIREBON  •  LINGKUNGAN MODERN  •  DOSEN PRAKTISI & AKADEMISI', 0, 74, 4);
      } else {
        ctx.font = `74px ${F.ultra}`;
        ctx.fillStyle = C.white;
        drawTrackedText(ctx, 'UNIVERSITAS', 0, -6, 4);
        ctx.fillStyle = C.gold;
        drawTrackedText(ctx, 'INSAN MAHARDIKA', 0, 76, 3);
        ctx.font = `21px ${F.mono}`;
        ctx.fillStyle = C.cyan;
        drawTrackedText(ctx, 'KAMPUS MODERN & INOVATIF CIREBON', 0, 152, 3);
      }
      ctx.restore();

      // Clean white flash transition right at start of Act 3 (5.25s)
      const flash = 1 - ease.expoOut(invLerp(0.0, 0.24, lt));
      if (flash > 0.01) {
        ctx.fillStyle = `rgba(255, 255, 255, ${flash})`;
        ctx.fillRect(0, 0, W, H);
      }
    }

    // ==================== ACT 4: "TETAP BEDA" ACRONYM COLLAPSE (7.25 - 9.25s) ====================
    _drawAct4(ctx, t) {
      const { W, H, isPortrait } = this;
      const lt = t - 7.25; // 0.00 -> 2.00s
      // 0.00 -> 1.22s: 6 kinetic values pop in rhythmically every 0.20s!
      // 1.22 -> 2.00s: Prefix letters collapse into COLOSSAL "TETAP BEDA"!
      const collapseP = ease.expoOut(invLerp(1.22, 1.62, lt));
      const lockHit = impactDecay(t, 8.50, 9.0);

      // Sunny crisp daylight Chalk backdrop
      ctx.fillStyle = C.chalk;
      ctx.fillRect(0, 0, W, H);
      drawGrid(ctx, W, H, C.cobalt, 0.06, isPortrait ? 90 : 110);

      // Subtle festive color aura on "TETAP BEDA" lock!
      if (collapseP > 0.01) {
        const cg = ctx.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, Math.max(W, H) * 0.58);
        cg.addColorStop(0, `rgba(255, 198, 41, ${0.26 * collapseP})`);
        cg.addColorStop(0.55, `rgba(11, 94, 215, ${0.10 * collapseP})`);
        cg.addColorStop(1, 'rgba(246, 249, 254, 0)');
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, W, H);
      }

      const items = [
        { pre: 'TE', rest: 'RAMPIL',  col: C.cobalt,  t0: 0.00 },
        { pre: 'TA', rest: 'NGGAP',   col: C.sky,     t0: 0.20 },
        { pre: 'P',  rest: 'EDULI',   col: C.green,   t0: 0.40 },
        { pre: 'BE', rest: 'RBUDAYA', col: C.goldDeep,t0: 0.60 },
        { pre: 'D',  rest: 'INAMIS',  col: C.crimson, t0: 0.80 },
        { pre: 'A',  rest: 'GAMIS',   col: C.navy,    t0: 1.00 },
      ];

      // PHASE 4A: 6 Acronym Values Build-Up (fades & compresses cleanly into center as TETAP BEDA locks!)
      const gridFade = 1 - ease.expoOut(invLerp(1.18, 1.40, lt));
      if (gridFade > 0.01) {
        ctx.save();
        ctx.globalAlpha = gridFade;

        // Top kicker
        ctx.font = `22px ${F.mono}`;
        ctx.fillStyle = C.cobalt;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, 'KARAKTER MAHASISWA UIM', W / 2, isPortrait ? 186 : 116, 6);

        if (!isPortrait) {
          // 16:9: Bold 2 rows × 3 columns architectural card grid!
          const cw = 530, ch = 260, gx = 36, gy = 36;
          const sx = (W - (cw * 3 + gx * 2)) / 2;
          const sy = 240;
          for (let i = 0; i < items.length; i++) {
            const it = items[i];
            if (lt < it.t0) continue;
            const p = ease.backOut(invLerp(it.t0, it.t0 + 0.24, lt), 1.45);
            const colI = i % 3, rowI = Math.floor(i / 3);
            const x = sx + colI * (cw + gx);
            const y = sy + rowI * (ch + gy);
            // Pull gently toward screen center right before collapse
            const pull = ease.expoIn(invLerp(1.08, 1.32, lt));
            const cx = lerp(x + cw / 2, W / 2, pull * 0.45);
            const cy = lerp(y + ch / 2, H / 2, pull * 0.45);

            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(p, p);
            drawRoundedRect(ctx, -cw / 2, -ch / 2, cw, ch, 26);
            ctx.fillStyle = C.white;
            ctx.fill();
            ctx.strokeStyle = it.col;
            ctx.lineWidth = 5;
            ctx.stroke();

            // Bold colored prefix badge on left + crisp rest of word!
            ctx.font = `82px ${F.ultra}`;
            const preW = ctx.measureText(it.pre).width;
            ctx.font = `54px ${F.bold}`;
            const restW = ctx.measureText(it.rest).width;
            const tot = preW + 24 + restW;
            const bx = -tot / 2;

            drawRoundedRect(ctx, bx - 16, -54, preW + 32, 108, 18);
            ctx.fillStyle = it.col;
            ctx.fill();

            ctx.textBaseline = 'middle';
            ctx.textAlign = 'left';
            ctx.font = `82px ${F.ultra}`;
            ctx.fillStyle = C.white;
            ctx.fillText(it.pre, bx, 5);
            ctx.font = `54px ${F.bold}`;
            ctx.fillStyle = C.navy;
            ctx.fillText(it.rest, bx + preW + 26, 6);
            ctx.restore();
          }
        } else {
          // 9:16: 6 Bold Stacked Vertical Story Cards (super kinetic on phone screens!)
          const cw = W - 128, ch = 186, gy = 26;
          const sy = 278;
          for (let i = 0; i < items.length; i++) {
            const it = items[i];
            if (lt < it.t0) continue;
            const p = ease.backOut(invLerp(it.t0, it.t0 + 0.24, lt), 1.4);
            const y = sy + i * (ch + gy);
            const pull = ease.expoIn(invLerp(1.08, 1.32, lt));
            const cy = lerp(y + ch / 2, H / 2, pull * 0.45);
            const slideX = (1 - p) * (i % 2 === 0 ? -360 : 360);

            ctx.save();
            ctx.translate(W / 2 + slideX, cy);
            ctx.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p);
            drawRoundedRect(ctx, -cw / 2, -ch / 2, cw, ch, 28);
            ctx.fillStyle = C.white;
            ctx.fill();
            ctx.strokeStyle = it.col;
            ctx.lineWidth = 5;
            ctx.stroke();

            // Left colored prefix block
            drawRoundedRect(ctx, -cw / 2 + 22, -ch / 2 + 22, 196, ch - 44, 20);
            ctx.fillStyle = it.col;
            ctx.fill();

            ctx.textBaseline = 'middle';
            ctx.font = `86px ${F.ultra}`;
            ctx.fillStyle = C.white;
            drawTrackedText(ctx, it.pre, -cw / 2 + 120, 4, 2);

            ctx.font = `68px ${F.bold}`;
            ctx.fillStyle = C.navy;
            drawTrackedText(ctx, it.pre + it.rest, -cw / 2 + 252, 4, 3, 'left');
            ctx.restore();
          }
        }
        ctx.restore();
      }

      // PHASE 4B: MONUMENTAL "TETAP BEDA!" COLLAPSE LOCK (8.47s -> 9.25s!)
      if (collapseP > 0.005) {
        const sPop = ease.backOut(invLerp(1.22, 1.56, lt), 1.55) * (1 + 0.06 * lockHit);
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.scale(sPop, sPop);

        // Joyful expanding ring burst on 8.50s lock!
        const sw = ease.expoOut(invLerp(1.25, 1.90, lt));
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = (1 - sw) * 16 + 2;
        ctx.globalAlpha = (1 - sw) * 0.7;
        ctx.beginPath(); ctx.arc(0, 0, sw * (isPortrait ? 580 : 760), 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;

        // Top badge (auto-measured so text ALWAYS fits cleanly with generous margins!)
        ctx.font = `22px ${F.bold}`;
        const tbLbl = '★  TAGLINE UNIVERSITAS INSAN MAHARDIKA';
        const bw = measureTrackedWidth(ctx, tbLbl, 3) + 74;
        const bh = 56;
        drawRoundedRect(ctx, -bw / 2, isPortrait ? -300 : -235, bw, bh, 28);
        ctx.fillStyle = C.navy;
        ctx.fill();
        ctx.fillStyle = C.gold;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, tbLbl, 0, isPortrait ? -271 : -206, 3);

        if (!isPortrait) {
          // Giant colorful split "TETAP" (UIM Navy) + "BEDA" (Crimson Flame) inside bold accent ribbon!
          ctx.font = `212px ${F.ultra}`;
          const w1 = measureTrackedWidth(ctx, 'TETAP', 10);
          const w2 = measureTrackedWidth(ctx, 'BEDA', 10);
          const gap = 42;
          const tot = w1 + gap + w2;
          const sx = -tot / 2;

          // Gold highlight pill behind "BEDA"
          drawRoundedRect(ctx, sx + w1 + gap - 26, -112, w2 + 52, 220, 28);
          ctx.fillStyle = C.crimson;
          ctx.fill();

          ctx.fillStyle = C.navy;
          drawTrackedText(ctx, 'TETAP', sx, 8, 10, 'left');
          ctx.fillStyle = C.white;
          drawTrackedText(ctx, 'BEDA', sx + w1 + gap, 8, 10, 'left');

          // Crisp 6-value legend underneath
          ctx.font = `24px ${F.bold}`;
          ctx.fillStyle = C.cobalt;
          drawTrackedText(ctx, 'TERAMPIL  •  TANGGAP  •  PEDULI  •  BERBUDAYA  •  DINAMIS  •  AGAMIS', 0, 178, 4);
        } else {
          // Stacked monumental "TETAP" / "BEDA" for 9:16 Reels!
          ctx.font = `228px ${F.ultra}`;
          ctx.fillStyle = C.navy;
          drawTrackedText(ctx, 'TETAP', 0, -90, 10);

          drawRoundedRect(ctx, -370, 42, 740, 224, 34);
          ctx.fillStyle = C.crimson;
          ctx.fill();
          ctx.fillStyle = C.white;
          drawTrackedText(ctx, 'BEDA', 0, 162, 14);

          ctx.font = `26px ${F.bold}`;
          ctx.fillStyle = C.cobalt;
          drawTrackedText(ctx, 'TERAMPIL  •  TANGGAP  •  PEDULI', 0, 344, 3);
          ctx.fillStyle = C.navy;
          drawTrackedText(ctx, 'BERBUDAYA  •  DINAMIS  •  AGAMIS', 0, 392, 3);
        }
        ctx.restore();

        drawCelebrationConfetti(ctx, W, H, lt - 1.22, clamp(collapseP * 0.9));
      }
    }

    // ==================== ACT 5: LOGO EXPLODE + REWIND + MAGNETIC REASSEMBLY (9.25 - 10.00s) ====================
    _drawAct5RewindAndExplode(ctx, t) {
      const { W, H, isPortrait } = this;
      const lt = t - 9.25; // 0.00 -> 0.75s
      // 0.00 -> 0.14s: UIM Seal pops & EXPLODES outward into 3D shards!
      // 0.14 -> 0.62s: Diagonal optical prism strips flash upbeat rewind echoes behind swirling 3D logo shards!
      // 0.62 -> 0.75s: Bullet-time freeze -> high-energy magnetic swirl compression into 10.00s lockup!

      ctx.fillStyle = C.navyDeep;
      ctx.fillRect(0, 0, W, H);

      const scrubU = invLerp(0.10, 0.66, lt);
      const tBase = lerp(9.05, 0.75, Math.pow(scrubU, 1.25));
      const spread = lerp(0.4, 2.2, Math.sin(scrubU * Math.PI));
      const offsets = [-1.0, -0.5, 0.0, 0.5, 1.0];

      // 1) Background: Playful diagonal prism rewind echoes of actual earlier scenes!
      const prismAlpha = clamp(Math.sin(invLerp(0.06, 0.72, lt) * Math.PI) * 0.78);
      if (prismAlpha > 0.02) {
        for (let b = 0; b < this.prismBufs.length; b++) {
          const tb = clamp(tBase + offsets[b] * spread, 0.55, 9.15);
          const bctx = this.prismBufs[b].getContext('2d');
          bctx.clearRect(0, 0, W, H);
          this._renderCoreScene(bctx, tb);
        }

        const NUM_STRIPS = isPortrait ? 10 : 12;
        const ANGLE = -0.24;
        const diagSpan = Math.hypot(W, H) * 1.18;
        const stripW = diagSpan / NUM_STRIPS;

        ctx.save();
        ctx.globalAlpha = prismAlpha * 0.52;
        for (let i = 0; i < NUM_STRIPS; i++) {
          const bufIdx = Math.min(this.prismBufs.length - 1, Math.floor((i / NUM_STRIPS) * this.prismBufs.length));
          const src = this.prismBufs[bufIdx];
          const shear = ((i % 2 === 0 ? 1 : -1) * 52) * Math.sin(scrubU * Math.PI);
          ctx.save();
          ctx.translate(W / 2, H / 2);
          ctx.rotate(ANGLE);
          const sx = -diagSpan / 2 + i * stripW;
          ctx.beginPath(); ctx.rect(sx, -diagSpan, stripW + 1, diagSpan * 2); ctx.clip();
          ctx.rotate(-ANGLE);
          ctx.translate(shear, shear * 0.3);
          ctx.drawImage(src, -W / 2, -H / 2);
          // Crisp cyan-gold prism cut gleam
          ctx.rotate(ANGLE);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(0,217,192,0.55)' : 'rgba(255,198,41,0.45)';
          ctx.fillRect(sx, -diagSpan, 5, diagSpan * 2);
          ctx.restore();
        }
        ctx.restore();
      }

      // Luminous radial vortex glow behind exploding 3D logo shards
      const vg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, Math.max(W, H) * 0.58);
      vg.addColorStop(0, 'rgba(30, 136, 255, 0.55)');
      vg.addColorStop(0.45, 'rgba(255, 198, 41, 0.16)');
      vg.addColorStop(1, 'rgba(4, 22, 56, 0.55)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);

      // 2) CENTERPIECE: TRUE 3D UIM LOGO SHARD EXPLOSION -> BULLET-TIME SUSPENSION -> MAGNETIC PULL!
      // Explosion curve: shoots rapidly from 0 -> 1.0 (lt 0.0 -> 0.25s), orbits in bullet-time (0.25 -> 0.58s),
      // begins magnetic pull inward (0.58 -> 0.75s -> completes smoothly inside Act 6 at t=10.00 -> 10.35s!)
      let scatter;
      if (lt < 0.25) {
        scatter = ease.expoOut(lt / 0.25);
      } else if (lt < 0.58) {
        scatter = 1.0 + Math.sin((lt - 0.25) * 4.5) * 0.06; // Bullet-time suspension!
      } else {
        scatter = lerp(1.0, 0.42, ease.expoIn((lt - 0.58) / 0.17));
      }

      const swirlAngle = lt * 2.4;
      const sealCenter = this._getHeroSealRect();
      const wmCenter = this._getHeroWordmarkRect();

      // Render exploding shards of BOTH Logo 1 (Seal) & Logo 2 (UiM Wordmark) in 3D space!
      this._draw3DLogoShards(ctx, this.sealShards, sealCenter.cx, sealCenter.cy, sealCenter.w, sealCenter.h, scatter, swirlAngle, true);
      this._draw3DLogoShards(ctx, this.wordmarkShards, wmCenter.cx, wmCenter.cy, wmCenter.w, wmCenter.h, scatter * 1.15, -swirlAngle * 0.85, false);

      // Initial shockwave ring right at 9.25s explosion!
      if (lt < 0.35) {
        const ep = ease.expoOut(lt / 0.35);
        ctx.save();
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = (1 - ep) * 18 + 2;
        ctx.globalAlpha = 1 - ep;
        ctx.beginPath(); ctx.arc(W / 2, H / 2, ep * (isPortrait ? 620 : 880), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Playful REWIND badge HUD
      const hudA = clamp(Math.sin(invLerp(0.05, 0.68, lt) * Math.PI) * 1.3);
      if (hudA > 0.02) {
        ctx.save();
        ctx.globalAlpha = hudA;
        const topY = isPortrait ? 140 : 58;
        drawRoundedRect(ctx, 64, topY, 270, 52, 26);
        ctx.fillStyle = C.crimson;
        ctx.fill();
        ctx.font = `22px ${F.mono}`;
        ctx.fillStyle = C.white;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, '◄◄ REWIND', 199, topY + 27, 4);

        const sec = Math.floor(tBase);
        const frm = Math.floor((tBase - sec) * FPS);
        drawRoundedRect(ctx, W - 320, topY, 256, 52, 26);
        ctx.fillStyle = 'rgba(4, 22, 56, 0.86)';
        ctx.fill();
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = C.gold;
        drawTrackedText(ctx, `00:0${sec}:${String(frm).padStart(2, '0')}`, W - 192, topY + 27, 4);
        ctx.restore();
      }
    }

    // Shared exact target rectangles for Logo 1 (Seal) + Logo 2 (UiM Wordmark) so Act 5 -> Act 6 reassembly is PIXEL-SEAMLESS!
    _getHeroSealRect() {
      const { W, isPortrait } = this;
      if (!isPortrait) {
        // Horizontal unified lockup inside white glass card centered at y=242
        // Combined width: seal(236) + gap(34) + wordmark(410) = 680
        const s = 236;
        return { cx: W / 2 - 222, cy: 242, w: s, h: s };
      } else {
        // Portrait unified lockup inside white glass card centered at y=418
        // Seal(228) + gap(26) + wordmark(394) = 648 (cleanly fits 1080 wide with luxurious margins!)
        const s = 228;
        return { cx: W / 2 - 210, cy: 418, w: s, h: s };
      }
    }

    _getHeroWordmarkRect() {
      const { W, isPortrait } = this;
      if (!isPortrait) {
        return { cx: W / 2 + 135, cy: 242, w: 410, h: 232 };
      } else {
        return { cx: W / 2 + 127, cy: 418, w: 394, h: 222 };
      }
    }

    _draw3DLogoShards(ctx, shards, targetCx, targetCy, targetW, targetH, scatter, swirlAngle, drawLinks) {
      const { W, H } = this;
      const fov = 900;
      const spreadX = Math.max(W, H) * 0.44;
      const spreadY = Math.max(W, H) * 0.36;
      const projected = [];

      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        // Staggered shard convergence for organic magnetic snap
        const localSc = clamp(scatter * (1 + s.delay * 0.8));
        const tx = targetCx + s.nx * targetW;
        const ty = targetCy + s.ny * targetH;

        // Swirl offset in 3D space
        const ang = swirlAngle * s.swirl * localSc;
        const ox = (s.ex * Math.cos(ang) - s.ey * Math.sin(ang)) * spreadX * localSc;
        const oy = (s.ex * Math.sin(ang) + s.ey * Math.cos(ang)) * spreadY * localSc;
        const oz = s.ez * 2.2 * localSc;

        const z = 4.2 + oz;
        if (z <= 0.3) continue;
        const scale = (fov / (z * 214));
        const px = lerp(tx, W / 2 + ox, localSc * 0.78) + (tx - W / 2) * (scale - 1) * localSc * 0.4;
        const py = lerp(ty, H / 2 + oy, localSc * 0.78) + (ty - H / 2) * (scale - 1) * localSc * 0.4;
        const tileSz = (targetW / 28) * s.sizeMul * clamp(scale, 0.45, 2.4);
        projected.push({ px, py, z, tileSz, col: s.col, rot: s.spin * localSc, shape: s.shape });
      }

      // Depth-sort back to front
      projected.sort((a, b) => b.z - a.z);

      // Subtle glowing neural links between nearby scattered shards (ties Logo Explode to AI/Informatika!)
      if (drawLinks && scatter > 0.22) {
        ctx.save();
        ctx.strokeStyle = C.cyan;
        ctx.lineWidth = 1.2;
        ctx.globalAlpha = clamp(scatter * 0.28, 0, 0.28);
        ctx.beginPath();
        for (let i = 0; i < projected.length - 12; i += 9) {
          const a = projected[i];
          const b = projected[i + 7];
          const d = Math.hypot(a.px - b.px, a.py - b.py);
          if (d < 165) { ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); }
        }
        ctx.stroke();
        ctx.restore();
      }

      // Draw shards
      ctx.save();
      for (const p of projected) {
        ctx.save();
        ctx.translate(p.px, p.py);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.globalAlpha = clamp(1.25 - p.z * 0.11, 0.35, 1.0);
        if (p.shape === 0) {
          ctx.fillRect(-p.tileSz / 2, -p.tileSz / 2, p.tileSz, p.tileSz);
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.tileSz * 0.65);
          ctx.lineTo(p.tileSz * 0.65, 0);
          ctx.lineTo(0, p.tileSz * 0.65);
          ctx.lineTo(-p.tileSz * 0.65, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // ==================== ACT 6 & 7: GRAND CELEBRATION LOCKUP + OUTRO (10.00 - 15.00s) ====================
    _drawAct6And7(ctx, t) {
      const { W, H, isPortrait, assets } = this;
      const lt = t - 10.00; // 0.00 -> 5.00s

      // Magnetic Reassembly completion right at start of Act 6 (lt 0.00 -> 0.42s)!
      const reassembleDone = ease.expoOut(invLerp(0.0, 0.42, lt));
      const shardRem = 1 - reassembleDone;
      const logoSolidAlpha = ease.expoOut(invLerp(0.22, 0.48, lt));
      const dropHit = impactDecay(t, 10.00, 9.5);
      const breathe = 1 + Math.sin(lt * 1.6) * 0.007;

      // Clean upbeat outro dissolve (14.25 -> 15.00s)
      const outroFade = ease.cubicInOut(invLerp(4.25, 4.94, lt));

      // 1) Radiant Uplifting UIM Sky-Cobalt Backdrop + Subtle Architectural Campus Glass Texture!
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.34, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.85);
      bg.addColorStop(0, '#1366DF');
      bg.addColorStop(0.50, '#072F75');
      bg.addColorStop(1, '#041436');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Soft ghostly campus reflection woven into the backdrop (gives real institutional pride!)
      ctx.save();
      ctx.globalAlpha = 0.14 * reassembleDone;
      drawImageCover(
        ctx,
        isPortrait ? assets.kampusDepan : assets.kampusHoriz,
        0, 0, W, H,
        1.06 + lt * 0.015,
        0.50, 0.42
      );
      ctx.restore();

      // Sunburst golden celebratory glow behind the hero lockup
      const sunG = ctx.createRadialGradient(W * 0.5, isPortrait ? 418 : 242, 20, W * 0.5, isPortrait ? 418 : 242, isPortrait ? 620 : 780);
      sunG.addColorStop(0, `rgba(255, 198, 41, ${0.26 * reassembleDone})`);
      sunG.addColorStop(0.5, `rgba(0, 217, 192, ${0.10 * reassembleDone})`);
      sunG.addColorStop(1, 'rgba(4, 20, 54, 0)');
      ctx.fillStyle = sunG;
      ctx.fillRect(0, 0, W, H);

      drawGrid(ctx, W, H, C.white, 0.045, isPortrait ? 90 : 110);

      // Celebratory floating confetti!
      drawCelebrationConfetti(ctx, W, H, lt, 0.85 * reassembleDone * (1 - outroFade));

      // Magnetic Shockwave Rings on 10.00s drop!
      if (lt < 0.85) {
        const sw = ease.expoOut(invLerp(0.0, 0.80, lt));
        const rCy = isPortrait ? 418 : 242;
        ctx.save();
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = (1 - sw) * 14 + 1.5;
        ctx.globalAlpha = (1 - sw) * 0.8;
        ctx.beginPath(); ctx.arc(W / 2, rCy, sw * (isPortrait ? 700 : 1050), 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = C.cyan;
        ctx.lineWidth = (1 - sw) * 8 + 1;
        ctx.globalAlpha = (1 - sw) * 0.65;
        ctx.beginPath(); ctx.arc(W / 2, rCy, sw * (isPortrait ? 520 : 820), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // ==================== OFFICIAL COMBINED UIM LOGO (SHARDS -> SOLID WHITE-CARD LOCKUP!) ====================
      const sealR = this._getHeroSealRect();
      const wmR = this._getHeroWordmarkRect();

      // Sleek Luminous White Frosted Showcase Pill behind Combined UIM Logo
      // (ensures official Navy UiM, Crimson Flame, AND White-Filled Circular Seal look 100% razor-sharp!)
      const cardPop = ease.backOut(invLerp(0.18, 0.56, lt), 1.3);
      const cardW = isPortrait ? 780 : 810;
      const cardH = isPortrait ? 290 : 284;
      const cardX = W / 2 - cardW / 2;
      const cardY = sealR.cy - cardH / 2;

      if (cardPop > 0.01) {
        ctx.save();
        ctx.translate(W / 2, sealR.cy);
        ctx.scale(cardPop * breathe, cardPop * breathe);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
        ctx.shadowBlur = 45;
        ctx.shadowOffsetY = 14;
        drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 38);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = 4;
        ctx.stroke();

        // Draw BOTH Logos united cleanly inside the hero pill:
        // Left: Logo 1 (`logo_seal.png` WITH solid white circular fill!)
        // Right: Logo 2 (`logo_wordmark_navy.png` — crisp UiM + UNIVERSITAS INSAN MAHARDIKA!)
        ctx.globalAlpha = logoSolidAlpha;
        if (assets.logoSeal) {
          ctx.drawImage(
            assets.logoSeal,
            sealR.cx - W / 2 - sealR.w / 2,
            -sealR.h / 2,
            sealR.w,
            sealR.h
          );
        }
        if (assets.logoWordmarkNavy) {
          ctx.drawImage(
            assets.logoWordmarkNavy,
            wmR.cx - W / 2 - wmR.w / 2,
            -wmR.h / 2,
            wmR.w,
            wmR.h
          );
        }

        // Specular sheen sweeping gracefully across the white logo pill at 11.2s -> 12.2s!
        if (lt >= 1.1 && lt <= 2.3) {
          const sp = ease.cubicInOut(invLerp(1.1, 2.3, lt));
          ctx.save();
          drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 38);
          ctx.clip();
          const gx = lerp(-cardW * 0.7, cardW * 0.7, sp);
          const gl = ctx.createLinearGradient(gx - 120, -cardH / 2, gx + 120, cardH / 2);
          gl.addColorStop(0, 'rgba(255,255,255,0)');
          gl.addColorStop(0.5, 'rgba(255, 224, 120, 0.42)');
          gl.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = gl;
          ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
          ctx.restore();
        }
        ctx.restore();
      }

      // Final magnetic convergence of the 3D Logo Shards snapping RIGHT ONTO the Logo Pill (lt 0.00 -> 0.42s)!
      if (shardRem > 0.01) {
        const sc = shardRem * 0.42;
        ctx.save();
        ctx.globalAlpha = clamp(shardRem * 1.8);
        this._draw3DLogoShards(ctx, this.sealShards, sealR.cx, sealR.cy, sealR.w, sealR.h, sc, shardRem * 1.4, false);
        this._draw3DLogoShards(ctx, this.wordmarkShards, wmR.cx, wmR.cy, wmR.w, wmR.h, sc * 1.1, -shardRem * 1.2, false);
        ctx.restore();
      }

      // ==================== HERO MESSAGE & "TETAP BEDA" CTA LOCKUP ====================
      const tP = ease.expoOut(invLerp(0.18, 0.72, lt));
      const cP = ease.backOut(invLerp(0.38, 0.92, lt), 1.35);

      if (!isPortrait) {
        // ---------- 16:9 YOUTUBE FINALE ----------
        ctx.save();
        ctx.translate(W / 2, 0);
        ctx.globalAlpha = tP;

        // Kicker: "AYO KULIAH" in bright sunlit Gold!
        ctx.font = `44px ${F.bold}`;
        ctx.fillStyle = C.gold;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, 'AYO KULIAH', 0, 468 + (1 - tP) * 35, 16);

        // Hero Centerpiece: "INFORMATIKA"
        const scHero = (1 + 0.04 * dropHit) * breathe;
        ctx.save();
        ctx.translate(0, 594);
        ctx.scale(scHero, scHero);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
        ctx.shadowBlur = 24;
        ctx.font = `168px ${F.ultra}`;
        ctx.fillStyle = C.white;
        drawTrackedText(ctx, 'INFORMATIKA', 0, 0, 10);
        ctx.restore();

        // Tagline Hero Strip: [ TETAP BEDA ] + 6 Core Values!
        ctx.save();
        ctx.translate(0, 766);
        ctx.scale(clamp(cP), clamp(cP));
        const tbW = 1480, tbH = 84;
        drawRoundedRect(ctx, -tbW / 2, -tbH / 2, tbW, tbH, 42);
        ctx.fillStyle = 'rgba(4, 22, 56, 0.76)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 198, 41, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Bold Crimson "TETAP BEDA" pill on left of strip
        drawRoundedRect(ctx, -tbW / 2 + 12, -tbH / 2 + 10, 340, tbH - 20, 32);
        ctx.fillStyle = C.crimson;
        ctx.fill();
        ctx.font = `30px ${F.ultra}`;
        ctx.fillStyle = C.white;
        drawTrackedText(ctx, 'TETAP BEDA', -tbW / 2 + 182, 2, 5);

        // Acronym values smoothly listed on right
        ctx.font = `22px ${F.bold}`;
        ctx.fillStyle = C.gold;
        drawTrackedText(ctx, 'TERAMPIL  •  TANGGAP  •  PEDULI  •  BERBUDAYA  •  DINAMIS  •  AGAMIS', 175, 2, 2.5);
        ctx.restore();

        // Bottom Informatics Specialty Strip
        const techP = ease.expoOut(invLerp(0.65, 1.25, lt));
        ctx.save();
        ctx.globalAlpha = techP * 0.96;
        ctx.shadowColor = 'rgba(4, 18, 48, 0.8)';
        ctx.shadowBlur = 12;
        ctx.font = `21px ${F.mono}`;
        ctx.fillStyle = '#8CFFF2';
        drawTrackedText(ctx, 'ILMU KOMPUTER   •   SISTEM INFORMASI   •   AI   •   MACHINE LEARNING   •   BIG DATA', 0, 900, 4);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.font = `19px ${F.bold}`;
        drawTrackedText(ctx, 'FAKULTAS TEKNIK  —  UNIVERSITAS INSAN MAHARDIKA CIREBON', 0, 954, 5);
        ctx.restore();

        ctx.restore();
      } else {
        // ---------- 9:16 SOCIAL PORTRAIT FINALE (IG REELS / WA STATUS SAFE-ZONE PERFECT!) ----------
        ctx.save();
        ctx.translate(W / 2, 0);
        ctx.globalAlpha = tP;

        // Kicker Pill: "▶ AYO KULIAH"
        drawRoundedRect(ctx, -230, 650, 460, 62, 31);
        ctx.fillStyle = C.gold;
        ctx.fill();
        ctx.font = `32px ${F.ultra}`;
        ctx.fillStyle = C.navy;
        ctx.textBaseline = 'middle';
        drawTrackedText(ctx, '▶  AYO KULIAH', 0, 682, 7);

        // Hero Centerpiece: "INFORMATIKA"
        const scHero = (1 + 0.04 * dropHit) * breathe;
        ctx.save();
        ctx.translate(0, 826);
        ctx.scale(scHero, scHero);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
        ctx.shadowBlur = 24;
        ctx.font = `122px ${F.ultra}`;
        ctx.fillStyle = C.white;
        drawTrackedText(ctx, 'INFORMATIKA', 0, 0, 4);
        ctx.restore();

        // Campus Sub-label
        ctx.font = `24px ${F.bold}`;
        ctx.fillStyle = '#B8E4FF';
        drawTrackedText(ctx, 'FAKULTAS TEKNIK • UIM CIREBON', 0, 926, 4);

        // Tagline Card: "TETAP BEDA" + 2-Line 6 Core Values!
        ctx.save();
        ctx.translate(0, 1140);
        ctx.scale(clamp(cP), clamp(cP));
        drawRoundedRect(ctx, -430, -142, 860, 284, 34);
        ctx.fillStyle = 'rgba(4, 22, 56, 0.78)';
        ctx.fill();
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = 3;
        ctx.stroke();

        drawRoundedRect(ctx, -265, -108, 530, 88, 44);
        ctx.fillStyle = C.crimson;
        ctx.fill();
        ctx.font = `54px ${F.ultra}`;
        ctx.fillStyle = C.white;
        drawTrackedText(ctx, 'TETAP BEDA', 0, -61, 8);

        ctx.font = `24px ${F.bold}`;
        ctx.fillStyle = C.gold;
        drawTrackedText(ctx, 'TERAMPIL  •  TANGGAP  •  PEDULI', 0, 36, 3);
        ctx.fillStyle = C.white;
        drawTrackedText(ctx, 'BERBUDAYA  •  DINAMIS  •  AGAMIS', 0, 84, 3);
        ctx.restore();

        // Bottom Tech Pills + Social CTA (cleanly inside IG/WA safe zone y < 1660!)
        const techP = ease.expoOut(invLerp(0.62, 1.22, lt));
        ctx.save();
        ctx.globalAlpha = techP;
        const tags = ['ILMU KOMPUTER', 'SISTEM INFORMASI', 'AI & ML', 'BIG DATA'];
        const tWidths = [290, 320, 210, 230];
        // Row 1
        this._drawMiniChip(ctx, -184, 1384, 324, 52, 'ILMU KOMPUTER', C.cyan);
        this._drawMiniChip(ctx,  184, 1384, 344, 52, 'SISTEM INFORMASI', C.skyLight);
        // Row 2
        this._drawMiniChip(ctx, -138, 1454, 370, 52, 'AI & MACHINE LEARNING', C.gold);
        this._drawMiniChip(ctx,  204, 1454, 240, 52, 'BIG DATA', C.greenBright);

        // Pulsing Social CTA Button ("YUK DAFTAR SEKARANG!")
        const ctaPulse = 1 + 0.03 * Math.sin(lt * 6.0);
        ctx.save();
        ctx.translate(0, 1582);
        ctx.scale(ctaPulse, ctaPulse);
        drawRoundedRect(ctx, -290, -40, 580, 80, 40);
        ctx.fillStyle = C.white;
        ctx.fill();
        ctx.font = `30px ${F.ultra}`;
        ctx.fillStyle = C.navy;
        drawTrackedText(ctx, 'YUK GABUNG SEKARANG! ↗', 0, 2, 4);
        ctx.restore();
        ctx.restore();

        ctx.restore();
      }

      // Clean upbeat outro dissolve to deep UIM Navy / Black on final frames
      if (outroFade > 0.001) {
        ctx.save();
        ctx.fillStyle = '#030C20';
        ctx.globalAlpha = outroFade;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }

    _drawMiniChip(ctx, cx, cy, w, h, label, col, overrideW = null) {
      const rw = overrideW || w;
      drawRoundedRect(ctx, cx - rw / 2, cy - h / 2, rw, h, 26);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = `19px ${F.bold}`;
      ctx.fillStyle = C.white;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, label, cx, cy + 1, 1.5);
    }

    // ==================== CORE SCENE DISPATCHER ====================
    _renderCoreScene(ctx, t) {
      const tc = clamp(t, 0, DURATION);
      if (tc < 0.50) this._drawAct0(ctx, tc);
      else if (tc < 2.25) this._drawAct1(ctx, tc);
      else if (tc < 5.25) this._drawAct2(ctx, tc);
      else if (tc < 7.25) this._drawAct3(ctx, tc);
      else if (tc < 9.25) this._drawAct4(ctx, tc);
      else this._drawAct6And7(ctx, tc);
    }

    _actStartFor(t) {
      const cuts = [0, 0.50, 2.25, 5.25, 7.25, 8.50, 9.25, 10.00];
      let s = 0;
      for (const c of cuts) if (t >= c) s = c;
      return s;
    }

    _isHighMotion(t) {
      return (
        (t >= 0.48 && t <= 0.72) ||
        (t >= 2.02 && t <= 2.55) ||
        (t >= 4.80 && t <= 5.45) ||
        (t >= 6.15 && t <= 6.65) ||
        (t >= 8.45 && t <= 8.78) ||
        (t >= 9.95 && t <= 10.35)
      );
    }

    _computeImpact(t) {
      const hits = [0.50, 1.50, 2.25, 5.25, 7.25, 8.50, 9.25, 10.00];
      let e = 0;
      for (const h of hits) e = Math.max(e, impactDecay(t, h, 14.0));
      if (t >= 9.25 && t < 10.00) e = Math.max(e, 0.55);
      return clamp(e);
    }

    _renderInstant(ctx, t) {
      if (t >= 9.25 && t < 10.00) {
        this._drawAct5RewindAndExplode(ctx, t);
      } else {
        this._renderCoreScene(ctx, t);
      }
    }

    renderAtTime(t) {
      const tc = clamp(t, 0, DURATION);
      const { W, H } = this;
      const outCtx = this.ctx;
      const sctx = this.sceneBuf.getContext('2d');

      // 1) Cut-boundary-safe temporal motion blur
      const actStart = this._actStartFor(tc);
      if (this.highQuality && this._isHighMotion(tc) && (tc - actStart) > 0.012) {
        const actx = this.accumBuf.getContext('2d');
        const subOffsets = [-0.010, -0.005, 0.0];
        const alphas = [1.0, 0.50, 0.48];
        actx.globalAlpha = 1;
        actx.fillStyle = '#000';
        actx.fillRect(0, 0, W, H);
        for (let i = 0; i < subOffsets.length; i++) {
          const ts = Math.max(actStart, clamp(tc + subOffsets[i], 0, DURATION));
          this._renderInstant(sctx, ts);
          actx.globalAlpha = alphas[i];
          actx.drawImage(this.sceneBuf, 0, 0);
        }
        actx.globalAlpha = 1;
        sctx.drawImage(this.accumBuf, 0, 0);
      } else {
        this._renderInstant(sctx, tc);
      }

      // 2) Tactile subtle pop micro-bounce / shake
      const impact = this._computeImpact(tc);
      const frameIdx = Math.round(tc * FPS);
      const r = mulberry32(frameIdx * 4099 + 19);
      const mag = impact * (tc >= 9.25 && tc < 10.0 ? 6.5 : 3.5);
      const shX = (r() - 0.5) * 2 * mag;
      const shY = (r() - 0.5) * 2 * mag;
      const pad = mag > 0.4 ? 1 + (mag / Math.min(W, H)) * 2.2 : 1;

      outCtx.save();
      outCtx.fillStyle = C.navyDeep;
      outCtx.fillRect(0, 0, W, H);
      outCtx.translate(W / 2 + shX, H / 2 + shY);
      outCtx.scale(pad, pad);
      outCtx.drawImage(this.sceneBuf, -W / 2, -H / 2);
      outCtx.restore();

      // 3) Subtle Luminous Bloom on dark/tech/finale acts (keeps daylight chalk crisp!)
      const isDaylight = tc < 2.24 || (tc >= 7.25 && tc < 9.25);
      if (!isDaylight && tc < 14.90) {
        const bctx = this.bloomBuf.getContext('2d');
        bctx.save();
        bctx.clearRect(0, 0, this.bloomBuf.width, this.bloomBuf.height);
        bctx.filter = 'blur(8px) brightness(1.12)';
        bctx.drawImage(this.sceneBuf, 0, 0, this.bloomBuf.width, this.bloomBuf.height);
        bctx.restore();

        outCtx.save();
        outCtx.globalCompositeOperation = 'screen';
        outCtx.globalAlpha = tc >= 9.25 && tc < 10.0 ? 0.28 : 0.16;
        outCtx.drawImage(this.bloomBuf, 0, 0, W, H);
        outCtx.restore();
      }

      // 4) Gentle optical vignette
      outCtx.save();
      const vig = outCtx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.44, W / 2, H / 2, Math.max(W, H) * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, isDaylight ? 'rgba(5, 38, 94, 0.10)' : 'rgba(2, 10, 28, 0.38)');
      outCtx.fillStyle = vig;
      outCtx.fillRect(0, 0, W, H);
      outCtx.restore();

      // 5) Subtle organic cinema grain (prevents H.264 banding on sky/blue gradients)
      if (tc < 14.94) {
        const gx = Math.floor(r() * 256);
        const gy = Math.floor(r() * 256);
        outCtx.save();
        outCtx.globalCompositeOperation = 'overlay';
        outCtx.globalAlpha = 0.028;
        outCtx.translate(-gx, -gy);
        outCtx.fillStyle = outCtx.createPattern(this.grainTile, 'repeat');
        outCtx.fillRect(gx, gy, W, H);
        outCtx.restore();
      }

      if (tc >= 14.96) {
        outCtx.fillStyle = '#030C20';
        outCtx.fillRect(0, 0, W, H);
      }
    }

    renderFrame(frameIndex) {
      this.renderAtTime(clamp(frameIndex / FPS, 0, DURATION));
    }
  }

  global.MotionEngineV2 = MotionEngineV2;
  global.MOTION_V2_CONFIG = { FPS, DURATION, TOTAL_FRAMES };
})(window);
