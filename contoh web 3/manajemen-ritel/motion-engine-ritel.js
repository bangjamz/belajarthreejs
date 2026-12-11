/**
 * ============================================================================
 *  PRODI MANAJEMEN RITEL — UNIVERSITAS INSAN MAHARDIKA (V2 REDESIGNED)
 *  Resolution: 1080x1920 @ 30fps | Duration: 15.000s (450 frames)
 *  Tempo Sync: 128.57 BPM (exact 14 frames/beat, fizzy K-Pop Soda-Pop groove!)
 *  Signature Accent: #64C6FF (Electric Sky Azure)
 *  Highlights:
 *    - Clean, bold, zero-clutter pacing (1 giant visual hook per beat!)
 *    - EAN-13 Barcode Scanner Hook (*BEEP!* + Fizzy Bubbles)
 *    - 6 Pop-Art Retail-Store-Signage Big Cards (Minimarket Tri-Stripe, Konbini
 *      #64C6FF, Gadget Flagship, Fresh Supermarket, Dept Store Sunburst, VIP E-CRM)
 *    - Both UIM Campus Buildings + Swinging S1 Manajemen Ritel Hang-Tag
 *    - Tactile Serrated Thermal Receipt ("Kuitansi Harga") -> "Cha-Ching!"
 *    - Barcode-Prism Rewind + 3D UIM Logo Explosion -> Magnetic Unification!
 * ============================================================================
 */

(function (global) {
  'use strict';

  const W = 1080;
  const H = 1920;
  const FPS = 30;
  const DURATION = 15.0;
  const TOTAL_FRAMES = 450;
  const BEAT = 14.0 / 30.0; // 0.466667s -> 128.57 BPM

  const C = {
    azure: '#64C6FF',        // SIGNATURE PRODI MANAJEMEN RITEL ACCENT
    azureBright: '#A3E2FF',
    azureDeep: '#1384D9',
    azureSoft: '#E6F6FF',
    navy: '#051B44',
    navyDeep: '#03112B',
    crimson: '#D61F26',
    crimsonBright: '#F02C34',
    gold: '#FFC629',
    green: '#1FA34A',
    alabaster: '#F6FAFF',
    white: '#FFFFFF',
  };

  const F = {
    ultra: '"Gotham Ultra", "Gotham Black", "Barlow Black", "Arial Black", sans-serif',
    black: '"Gotham Black", "Gotham Ultra", "Arial Black", sans-serif',
    bold: '"Gotham Bold", "Barlow Bold", "Avenir Next", "Helvetica Neue", sans-serif',
    cond: '"GothamCond Ultra", "GothamCond Bold", "DIN Condensed", sans-serif',
    mono: '"Syne Mono", "Menlo", "Monaco", monospace',
  };

  // ==================== MATH & EASING ====================
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);

  const ease = {
    expoOut: (t) => { const x = clamp(t); return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); },
    expoIn: (t) => { const x = clamp(t); return x <= 0 ? 0 : Math.pow(2, 10 * (x - 1)); },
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

  function drawArchWindow(ctx, x, y, w, h, rBot = 38) {
    const rTop = w / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + rTop);
    ctx.arc(x + rTop, y + rTop, rTop, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h - rBot);
    ctx.arcTo(x + w, y + h, x + w - rBot, y + h, rBot);
    ctx.lineTo(x + rBot, y + h);
    ctx.arcTo(x, y + h, x, y + h - rBot, rBot);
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

  function measureTrackedWidth(ctx, text, tracking = 0) {
    const chars = Array.from(text);
    let w = 0;
    for (let i = 0; i < chars.length; i++) {
      w += ctx.measureText(chars[i]).width + (i < chars.length - 1 ? tracking : 0);
    }
    return w;
  }

  function drawAutoPill(ctx, cx, cy, text, fontStr, tracking, bgCol, fgCol, padX = 36, h = 58, strokeCol = null) {
    ctx.save();
    ctx.font = fontStr;
    ctx.textBaseline = 'middle';
    const tw = measureTrackedWidth(ctx, text, tracking);
    const pw = tw + padX * 2;
    drawRoundedRect(ctx, cx - pw / 2, cy - h / 2, pw, h, h / 2);
    ctx.fillStyle = bgCol;
    ctx.fill();
    if (strokeCol) {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = fgCol;
    drawTrackedText(ctx, text, cx, cy + 1, tracking);
    ctx.restore();
    return pw;
  }

  function drawClippedWord(ctx, text, cx, cy, fontSize, fontFamily, color, prog, opts = {}) {
    const { tracking = 0, stagger = 0.055, rise = fontSize * 1.15 } = opts;
    ctx.save();
    ctx.font = `${fontSize}px ${fontFamily}`;
    ctx.textBaseline = 'middle';
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    const startX = cx - totalW / 2;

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

  function drawGrid(ctx, color, alpha = 0.065, step = 90, ox = 0, oy = 0) {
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

  // ==================== FIZZY SODA-POP RISING BUBBLES + SPARKLES ====================
  const BUBBLES = (() => {
    const r = mulberry32(500409);
    const cols = [C.azure, C.azureBright, C.gold, C.crimsonBright, C.white];
    return Array.from({ length: 58 }, () => ({
      x: r(), y: r(),
      speed: 0.10 + r() * 0.22,
      rad: 6 + r() * 22,
      wobble: 14 + r() * 28,
      phase: r() * Math.PI * 2,
      col: cols[Math.floor(r() * cols.length)],
      isSolid: r() < 0.35,
    }));
  })();

  function drawFizzyBubbles(ctx, lt, alpha = 1.0) {
    if (alpha <= 0.01) return;
    ctx.save();
    for (const b of BUBBLES) {
      const py = (((b.y - lt * b.speed) % 1) + 1) % 1 * H;
      const px = b.x * W + Math.sin(lt * 2.4 + b.phase) * b.wobble;
      ctx.save();
      ctx.globalAlpha = alpha * (b.isSolid ? 0.32 : 0.42);
      if (b.isSolid) {
        ctx.fillStyle = b.col;
        ctx.beginPath(); ctx.arc(px, py, b.rad * 0.65, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = b.col;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(px, py, b.rad, 0, Math.PI * 2); ctx.stroke();
        // Glossy soda-bubble highlight dot!
        ctx.fillStyle = C.white;
        ctx.beginPath(); ctx.arc(px - b.rad * 0.32, py - b.rad * 0.32, b.rad * 0.22, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ==================== BIG BOLD POP-ART RETAIL VECTOR ICONS ====================
  function drawBigRetailIcon(ctx, kind, cx, cy, r, primary, secondary) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (kind === 'omni') {
      // Iconic Minimarket Awning Storefront + Sync Phone!
      // Awning scalloped roof
      const awY = -0.58 * r, awH = 0.32 * r;
      const stripes = 5;
      const sw = (1.36 * r) / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? primary : secondary;
        drawRoundedRect(ctx, -0.68 * r + i * sw, awY, sw + 1, awH, 10);
        ctx.fill();
      }
      // Store glass facade
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.08;
      drawRoundedRect(ctx, -0.62 * r, awY + awH - 4, 1.24 * r, 0.82 * r, 14);
      ctx.fill();
      ctx.stroke();
      // Glass window + door
      ctx.fillStyle = C.azure;
      drawRoundedRect(ctx, -0.46 * r, -0.06 * r, 0.44 * r, 0.40 * r, 8); ctx.fill();
      ctx.fillStyle = primary;
      drawRoundedRect(ctx, 0.12 * r, -0.06 * r, 0.34 * r, 0.60 * r, 8); ctx.fill();
      // Sync signal arcs on top-right
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = r * 0.07;
      for (const rad of [0.22, 0.38]) {
        ctx.beginPath(); ctx.arc(0.56 * r, -0.56 * r, rad * r, -Math.PI * 0.65, -Math.PI * 0.05); ctx.stroke();
      }
    } else if (kind === 'merch') {
      // Iconic Konbini Sky-Blue Display Shelf + Luxury Shopping Bag & Spotlight!
      // Overhead spotlight glow cone
      const sg = ctx.createLinearGradient(0, -0.82 * r, 0, 0.45 * r);
      sg.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
      sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-0.18 * r, -0.82 * r); ctx.lineTo(0.18 * r, -0.82 * r);
      ctx.lineTo(0.75 * r, 0.52 * r); ctx.lineTo(-0.75 * r, 0.52 * r);
      ctx.closePath(); ctx.fill();

      // Big Shopping Bag silhouette centered on shelf
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.09;
      ctx.beginPath();
      ctx.arc(0, -0.34 * r, 0.24 * r, Math.PI, 0, false);
      ctx.stroke();

      ctx.fillStyle = primary;
      drawRoundedRect(ctx, -0.46 * r, -0.34 * r, 0.92 * r, 0.84 * r, 18);
      ctx.fill();
      // Crisp star emblem on bag
      ctx.fillStyle = secondary;
      ctx.font = `${Math.round(r * 0.48)}px ${F.ultra}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('★', 0, 0.10 * r);
      // Shelf rail underneath
      ctx.fillStyle = secondary;
      drawRoundedRect(ctx, -0.76 * r, 0.54 * r, 1.52 * r, 0.12 * r, 8); ctx.fill();
    } else if (kind === 'ecomm') {
      // Big Smartphone + E-Commerce Cart + Checkout Badge!
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.07;
      drawRoundedRect(ctx, -0.44 * r, -0.72 * r, 0.88 * r, 1.44 * r, 24);
      ctx.fill(); ctx.stroke();
      // Screen
      ctx.fillStyle = C.azureSoft;
      drawRoundedRect(ctx, -0.34 * r, -0.52 * r, 0.68 * r, 1.00 * r, 12);
      ctx.fill();
      // Crisp shopping cart inside screen
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.075;
      ctx.beginPath();
      ctx.moveTo(-0.26 * r, -0.22 * r); ctx.lineTo(-0.14 * r, -0.22 * r);
      ctx.lineTo(-0.04 * r,  0.10 * r); ctx.lineTo(0.22 * r,  0.10 * r);
      ctx.lineTo(0.28 * r,  -0.12 * r); ctx.lineTo(-0.10 * r, -0.12 * r);
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.beginPath(); ctx.arc(-0.02 * r, 0.24 * r, 0.06 * r, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0.18 * r,  0.24 * r, 0.06 * r, 0, Math.PI * 2); ctx.fill();
      // Floating "+1" red notification bubble!
      ctx.fillStyle = secondary;
      ctx.beginPath(); ctx.arc(0.42 * r, -0.52 * r, 0.24 * r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `${Math.round(r * 0.25)}px ${F.ultra}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('+1', 0.42 * r, -0.51 * r);
    } else if (kind === 'logistics') {
      // Big Fresh Delivery Truck + Speed Lines!
      // Cargo container
      ctx.fillStyle = primary;
      drawRoundedRect(ctx, -0.72 * r, -0.44 * r, 0.94 * r, 0.72 * r, 14); ctx.fill();
      // Fresh stripe on truck box
      ctx.fillStyle = secondary;
      ctx.fillRect(-0.72 * r, -0.10 * r, 0.94 * r, 0.16 * r);
      // Cab
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.07;
      ctx.beginPath();
      ctx.moveTo(0.22 * r, -0.22 * r); ctx.lineTo(0.56 * r, -0.22 * r);
      ctx.lineTo(0.74 * r, 0.02 * r);  ctx.lineTo(0.74 * r, 0.28 * r);
      ctx.lineTo(0.22 * r, 0.28 * r);  ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Wheels
      for (const wx of [-0.42 * r, 0.46 * r]) {
        ctx.fillStyle = C.navy;
        ctx.beginPath(); ctx.arc(wx, 0.36 * r, 0.18 * r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.gold;
        ctx.beginPath(); ctx.arc(wx, 0.36 * r, 0.08 * r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === 'mkt') {
      // Big Viral Megaphone + Radiant Sunburst Rays!
      ctx.save();
      ctx.fillStyle = secondary;
      ctx.globalAlpha = 0.28;
      for (let i = 0; i < 12; i++) {
        ctx.save();
        ctx.rotate((i / 12) * Math.PI * 2);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.95 * r, -0.10 * r); ctx.lineTo(0.95 * r, 0.10 * r);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      // Megaphone body
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.075;
      ctx.beginPath();
      ctx.moveTo(-0.56 * r, -0.18 * r); ctx.lineTo(-0.14 * r, -0.18 * r);
      ctx.lineTo(0.46 * r, -0.54 * r);  ctx.lineTo(0.46 * r,  0.46 * r);
      ctx.lineTo(-0.14 * r,  0.14 * r); ctx.lineTo(-0.56 * r,  0.14 * r);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Handle
      ctx.fillStyle = secondary;
      drawRoundedRect(ctx, -0.44 * r, 0.14 * r, 0.18 * r, 0.38 * r, 8); ctx.fill();
      // Sound burst waves
      ctx.strokeStyle = secondary;
      ctx.lineWidth = r * 0.08;
      ctx.beginPath(); ctx.arc(0.54 * r, -0.04 * r, 0.24 * r, -0.65, 0.65); ctx.stroke();
      ctx.beginPath(); ctx.arc(0.58 * r, -0.04 * r, 0.40 * r, -0.55, 0.55); ctx.stroke();
    } else if (kind === 'crm') {
      // Big VIP Customer Loyalty Heart + 5-Star Crown!
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.moveTo(0, 0.58 * r);
      ctx.bezierCurveTo(-0.92 * r, 0.02 * r, -0.80 * r, -0.68 * r, 0, -0.22 * r);
      ctx.bezierCurveTo( 0.80 * r, -0.68 * r, 0.92 * r, 0.02 * r, 0, 0.58 * r);
      ctx.fill();
      // Crisp white heart highlight
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(-0.26 * r, -0.24 * r, 0.12 * r, 0, Math.PI * 2); ctx.fill();
      // 5 Gold Stars arcing cleanly above!
      ctx.fillStyle = C.gold;
      ctx.font = `${Math.round(r * 0.28)}px ${F.ultra}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = -2; i <= 2; i++) {
        ctx.fillText('★', i * 0.28 * r, -0.68 * r + Math.abs(i) * 0.06 * r);
      }
    }
    ctx.restore();
  }

  // Precomputed EAN-13 Barcode Pattern
  const BARCODE_BARS = (() => {
    const r = mulberry32(8992026);
    const bars = [];
    let cursor = 0;
    for (let i = 0; i < 46; i++) {
      const isGuard = i < 2 || i > 43 || (i >= 22 && i <= 23);
      const w = isGuard ? 6 : [4, 7, 11, 15][Math.floor(r() * 4)];
      const gap = isGuard ? 6 : [5, 8, 12][Math.floor(r() * 3)];
      bars.push({ x: cursor, w, isGuard });
      cursor += w + gap;
    }
    return { bars, totalW: cursor };
  })();

  // Sample UIM logos into 3D color-accurate shard galaxies
  function sampleLogoShards(img, cols, rows, seed) {
    const tmp = document.createElement('canvas');
    tmp.width = cols; tmp.height = rows;
    const tctx = tmp.getContext('2d');
    tctx.drawImage(img, 0, 0, cols, rows);
    const data = tctx.getImageData(0, 0, cols, rows).data;
    const r = mulberry32(seed);
    const out = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = (y * cols + x) * 4;
        if (data[idx + 3] < 85) continue;
        const nx = (x + 0.5) / cols - 0.5;
        const ny = (y + 0.5) / rows - 0.5;
        const ang = Math.atan2(ny, nx) + (r() - 0.5) * 0.85;
        const dist = 0.25 + Math.hypot(nx, ny) * 1.7 + r() * 1.1;
        out.push({
          nx, ny,
          col: `rgb(${data[idx]},${data[idx + 1]},${data[idx + 2]})`,
          ex: Math.cos(ang) * dist * 1.4,
          ey: Math.sin(ang) * dist * 1.35 + (r() - 0.5) * 0.5,
          ez: (r() - 0.35) * 3.2,
          spin: (r() - 0.5) * 11.0,
          swirl: (r() < 0.5 ? 1 : -1) * (1.2 + r() * 2.0),
          delay: r() * 0.24,
          sizeMul: 0.85 + r() * 0.55,
          shape: r() < 0.55 ? 0 : 1,
        });
      }
    }
    return out;
  }

  // ==================== MAIN V2 REDESIGNED MANAJEMEN RITEL ENGINE ====================
  class MotionEngineRitel {
    constructor(canvas, assets, opts = {}) {
      this.canvas = canvas;
      this.canvas.width = W;
      this.canvas.height = H;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.assets = assets;
      this.highQuality = opts.highQuality !== false;

      this.sceneBuf = this._makeBuf(W, H);
      this.accumBuf = this._makeBuf(W, H);
      this.bloomBuf = this._makeBuf(W / 4, H / 4);
      this.prismBufs = Array.from({ length: 5 }, () => this._makeBuf(W, H));
      this.grainTile = this._makeGrainTile(256);

      this.sealShards = assets.logoSeal ? sampleLogoShards(assets.logoSeal, 28, 28, 30411) : [];
      this.wmShards = assets.logoWordmarkNavy ? sampleLogoShards(assets.logoWordmarkNavy, 40, 22, 88217) : [];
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
      const r = mulberry32(640299);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(r() * 255);
        img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      gctx.putImageData(img, 0, 0);
      return c;
    }

    // ==================== ACT 0: BARCODE SCAN + FIZZY POP HOOK (0.000 - 0.933s) ====================
    _drawAct0(ctx, t) {
      const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 1250);
      bg.addColorStop(0, C.white);
      bg.addColorStop(0.65, C.alabaster);
      bg.addColorStop(1, C.azureSoft);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      drawGrid(ctx, C.azureDeep, 0.055, 90);

      // Fizz bubbles pop up right on 0.45s soda-pop!
      if (t >= 0.44) {
        drawFizzyBubbles(ctx, (t - 0.44) * 2.2, clamp((t - 0.44) * 4));
      }

      const openP = ease.expoIn(invLerp(0.66, 0.933, t));
      const boxW = 810, boxH = 550;

      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(1 + openP * 0.42, 1 + openP * 0.22);
      ctx.globalAlpha = 1 - openP;

      ctx.shadowColor = 'rgba(5, 27, 68, 0.14)';
      ctx.shadowBlur = 46;
      ctx.shadowOffsetY = 18;
      drawRoundedRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 40);
      ctx.fillStyle = C.white;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = C.azure;
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.font = `22px ${F.mono}`;
      ctx.fillStyle = C.azureDeep;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, 'UIM CIREBON  //  2026', 0, -boxH / 2 + 54, 4);

      // Crisp EAN-13 Barcode
      const scaleX = 650 / BARCODE_BARS.totalW;
      const beeped = t >= 0.30;
      for (let i = 0; i < BARCODE_BARS.bars.length; i++) {
        const b = BARCODE_BARS.bars[i];
        const split = openP * (i < 23 ? -540 : 540);
        ctx.fillStyle = beeped && i % 4 === 0 ? C.azureDeep : C.navy;
        ctx.fillRect(-325 + b.x * scaleX + split, -142, Math.max(2, b.w * scaleX), b.isGuard ? 290 : 265);
      }

      ctx.font = `28px ${F.mono}`;
      ctx.fillStyle = C.navy;
      drawTrackedText(ctx, '8  992026  UIM  RITEL', 0, 184, 9);

      // Blazing #64C6FF + Crimson Scanner Laser Beam (0.04 -> 0.40s)
      if (t >= 0.03 && t <= 0.42) {
        const lp = ease.cubicInOut(invLerp(0.03, 0.31, t));
        const ly = lerp(-175, 165, lp);
        const lg = ctx.createLinearGradient(0, ly - 38, 0, ly + 38);
        lg.addColorStop(0, 'rgba(100,198,255,0)');
        lg.addColorStop(0.45, 'rgba(100,198,255,0.6)');
        lg.addColorStop(0.5, C.crimsonBright);
        lg.addColorStop(0.55, 'rgba(100,198,255,0.6)');
        lg.addColorStop(1, 'rgba(100,198,255,0)');
        ctx.fillStyle = lg;
        ctx.fillRect(-370, ly - 38, 740, 76);
        ctx.fillStyle = C.crimsonBright;
        ctx.fillRect(-360, ly - 3, 720, 6);
      }
      ctx.restore();

      // Big Joyful Scanned Stamp on 0.30s *BEEP!*
      if (t >= 0.30) {
        const pop = ease.elasticPop(invLerp(0.30, 0.58, t));
        ctx.save();
        ctx.translate(W / 2, H / 2 + 390);
        ctx.scale(pop, pop);
        ctx.globalAlpha = 1 - openP;
        drawAutoPill(ctx, 0, 0, '✓  SCANNED! SIAP SUKSES?', `28px ${F.ultra}`, 3, C.azure, C.navy, 42, 74);
        ctx.restore();
      }

      // Vertical #64C6FF Barcode Curtain opening into Act 1
      if (openP > 0.01) {
        ctx.save();
        ctx.fillStyle = C.azure;
        ctx.globalAlpha = Math.sin(openP * Math.PI) * 0.9;
        for (let k = 0; k < 8; k++) {
          ctx.fillRect((k / 8) * W, 0, (W / 8) * (1 - openP), H);
        }
        ctx.restore();
      }
    }

    // ==================== ACT 1: "AYO KULIAH MANAJEMEN RITEL!" (0.933 - 2.800s) ====================
    _drawAct1(ctx, t) {
      const { assets } = this;
      const lt = t - 0.933; // 0.00 -> 1.867s
      const enter = ease.expoOut(invLerp(0.0, 0.36, lt));
      const exitP = ease.expoIn(invLerp(1.66, 1.867, lt));
      const bounce = 1 + 0.032 * Math.abs(Math.sin((lt / BEAT) * Math.PI));

      // Sunny bubbly sky-tinted alabaster background
      const bg = ctx.createRadialGradient(W / 2, 540, 40, W / 2, 720, 1280);
      bg.addColorStop(0, C.white);
      bg.addColorStop(0.55, C.alabaster);
      bg.addColorStop(1, '#D8F1FF');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      drawGrid(ctx, C.azureDeep, 0.05, 90, lt * 30, 0);
      drawFizzyBubbles(ctx, lt, 0.72 * enter);

      // Top Safe-Zone UIM Brand Anchor (y=130)
      ctx.save();
      ctx.globalAlpha = enter;
      if (assets.logoSeal) ctx.drawImage(assets.logoSeal, 74, 114, 88, 88);
      ctx.textBaseline = 'middle';
      ctx.font = `24px ${F.bold}`;
      ctx.fillStyle = C.navy;
      drawTrackedText(ctx, 'UNIVERSITAS INSAN MAHARDIKA', 184, 144, 2, 'left');
      ctx.font = `18px ${F.mono}`;
      ctx.fillStyle = C.azureDeep;
      drawTrackedText(ctx, 'UIM CIREBON  •  PRODI S1', 184, 178, 2.5, 'left');
      ctx.restore();

      // Clean Iconic Arch Storefront Window showcasing UIM Campus!
      const archW = 700, archH = 600;
      const archX = W / 2 - archW / 2;
      const archY = 242 + (1 - enter) * 120;

      ctx.save();
      ctx.shadowColor = 'rgba(5, 27, 68, 0.18)';
      ctx.shadowBlur = 42;
      ctx.shadowOffsetY = 18;
      drawArchWindow(ctx, archX, archY, archW, archH, 36);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.clip();
      drawImageCover(ctx, assets.kampusHoriz, archX, archY, archW, archH, 1.06 + lt * 0.05, 0.48, 0.44);
      ctx.restore();

      ctx.save();
      drawArchWindow(ctx, archX, archY, archW, archH, 36);
      ctx.strokeStyle = C.azure;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.restore();

      // Lower Half — BIG, JOYFUL, ZERO CLUTTER:
      // 1) "AYO KULIAH"
      drawClippedWord(ctx, 'AYO KULIAH', W / 2, 995, 134, F.ultra, C.navy, invLerp(0.0, 0.34, lt), {
        tracking: 6, stagger: 0.04, rise: 160,
      });

      // 2) Giant Electric #64C6FF Retail Store Awning Signboard: "MANAJEMEN RITEL"
      const bP = ease.backOut(invLerp(0.16, 0.56, lt), 1.45);
      ctx.save();
      ctx.translate(W / 2, 1245);
      ctx.scale(clamp(bP) * bounce, clamp(bP) * bounce);

      // Cute minimarket tri-accent awning stripes along top of signboard!
      drawRoundedRect(ctx, -445, -148, 890, 296, 38);
      ctx.fillStyle = C.azure;
      ctx.fill();
      ctx.strokeStyle = C.navy;
      ctx.lineWidth = 7;
      ctx.stroke();

      // Crisp crimson & gold top trim bar (unmistakable retail fascia!)
      ctx.save();
      drawRoundedRect(ctx, -445, -148, 890, 296, 38);
      ctx.clip();
      ctx.fillStyle = C.crimson;
      ctx.fillRect(-450, -150, 898, 22);
      ctx.fillStyle = C.gold;
      ctx.fillRect(-450, -128, 898, 14);
      ctx.restore();

      ctx.textBaseline = 'middle';
      ctx.font = `102px ${F.ultra}`;
      ctx.fillStyle = C.navy;
      drawTrackedText(ctx, 'MANAJEMEN', 0, -24, 5);
      ctx.font = `122px ${F.ultra}`;
      ctx.fillStyle = C.white;
      drawTrackedText(ctx, 'RITEL', 0, 86, 14);
      ctx.restore();

      // 3) Instant crystal-clear context pill: "MINIMARKET • MALL • E-COMMERCE"
      const p3 = ease.backOut(invLerp(0.45, 0.88, lt), 1.35);
      ctx.save();
      ctx.translate(W / 2, 1510);
      ctx.scale(clamp(p3), clamp(p3));
      drawAutoPill(ctx, 0, 0, 'MINIMARKET  •  MALL  •  E-COMMERCE', `26px ${F.bold}`, 2.5, C.navy, C.gold, 40, 70);
      ctx.restore();

      // Snappy slide-left wipe into Act 2 Retail Brand Signboard Cards!
      if (exitP > 0.001) {
        ctx.fillStyle = C.navyDeep;
        ctx.fillRect(W * (1 - exitP), 0, W * exitP + 2, H);
      }
    }

    // ==================== ACT 2: 6 ICONIC RETAIL-BRAND-STYLE BIG CARDS (2.800 - 6.533s) ====================
    _drawAct2RetailCards(ctx, t) {
      const lt = t - 2.800; // 0.00 -> 3.733s
      const CARD_DUR = 3.733 / 6; // ~0.622s per iconic signboard card!
      const idx = clamp(Math.floor(lt / CARD_DUR), 0, 5);
      const clt = lt - idx * CARD_DUR; // 0.00 -> 0.622s inside current card!

      // 6 Iconic Indonesian Retail Store DNA Themes (ZERO tiny text — ONLY 1 GIANT WORD + 1 BIG ICON + 1 SHORT TAG!)
      const cards = [
        {
          // 1) Minimarket Tri-Stripe DNA (Alfamart / Indomaret vibes!)
          style: 'minimarket',
          num: '01 / 06',
          kicker: 'STYLE MINIMARKET MODERN',
          title: 'OMNICHANNEL',
          titleSize: 94,
          sub: 'ONLINE  +  OFFLINE STORE',
          icon: 'omni',
          bgTop: '#0B3D91',
          bgBot: '#051B44',
          cardBg: '#FFFFFF',
          accent1: '#D81E27', // Minimarket Red
          accent2: '#FFC629', // Minimarket Gold
          accent3: '#004C97', // Minimarket Blue
          titleCol: '#004C97',
          subBg: '#D81E27',
          subFg: '#FFFFFF',
        },
        {
          // 2) Japanese Konbini Sky-Blue #64C6FF DNA (Lawson vibes — prodi's EXACT accent color!)
          style: 'konbini',
          num: '02 / 06',
          kicker: 'STYLE KONBINI & BOUTIQUE',
          title: 'VISUAL MERCH',
          titleSize: 94,
          sub: 'PENATAAN PRODUK KEREN',
          icon: 'merch',
          bgTop: '#1689DB',
          bgBot: '#062B66',
          cardBg: C.azure,    // FULL SIGNATURE #64C6FF CARD!!
          accent1: '#FFFFFF',
          accent2: '#051B44',
          accent3: C.gold,
          titleCol: '#FFFFFF',
          subBg: '#051B44',
          subFg: C.azureBright,
        },
        {
          // 3) Gadget Flagship Retail DNA (Erafone / Erajaya vibes!)
          style: 'gadget',
          num: '03 / 06',
          kicker: 'STYLE GADGET & TECH STORE',
          title: 'E-COMMERCE',
          titleSize: 100,
          sub: 'TOKO DIGITAL 24/7',
          icon: 'ecomm',
          bgTop: '#082567',
          bgBot: '#03112B',
          cardBg: '#FFFFFF',
          accent1: '#0A49C4',
          accent2: '#E31E24',
          accent3: C.azure,
          titleCol: '#0A49C4',
          subBg: C.azure,
          subFg: '#051B44',
        },
        {
          // 4) Fresh Supermarket Mega-Banner DNA (Super Indo vibes!)
          style: 'supermarket',
          num: '04 / 06',
          kicker: 'STYLE SUPERMARKET BESAR',
          title: 'LOGISTICS',
          titleSize: 112,
          sub: 'SUPPLY  &  BUDGETING',
          icon: 'logistics',
          bgTop: '#106B34',
          bgBot: '#052919',
          cardBg: '#FFFFFF',
          accent1: '#D61F26', // Fresh Red
          accent2: '#1FA34A', // Fresh Green
          accent3: '#FFC629', // Promo Yellow
          titleCol: '#D61F26',
          subBg: '#1FA34A',
          subFg: '#FFFFFF',
        },
        {
          // 5) Department Store Sunburst Red-Gold DNA (Matahari vibes!)
          style: 'deptstore',
          num: '05 / 06',
          kicker: 'STYLE DEPARTMENT STORE',
          title: 'DIGITAL MKT',
          titleSize: 102,
          sub: 'CAMPAIGN  &  VIRAL ADS',
          icon: 'mkt',
          bgTop: '#9B0D20',
          bgBot: '#380510',
          cardBg: '#C8102E',
          accent1: '#FFC629',
          accent2: '#FFFFFF',
          accent3: C.azure,
          titleCol: '#FFFFFF',
          subBg: '#FFC629',
          subFg: '#051B44',
        },
        {
          // 6) VIP Flagship Loyalty Card DNA (UIM Signature #64C6FF + Navy + Gold!)
          style: 'vip',
          num: '06 / 06',
          kicker: 'STYLE VIP MEMBER CARD',
          title: 'E-CRM',
          titleSize: 146,
          sub: 'LOYALTY PELANGGAN ★ 5.0',
          icon: 'crm',
          bgTop: '#0E488A',
          bgBot: '#03112B',
          cardBg: '#061D4A',
          accent1: C.azure,
          accent2: C.crimsonBright,
          accent3: C.gold,
          titleCol: C.azure,
          subBg: C.gold,
          subFg: '#051B44',
        },
      ];

      const card = cards[idx];
      const popIn = ease.backOut(invLerp(0.0, 0.24, clt), 1.45);
      const beatPulse = 1 + 0.03 * impactDecay(clt, 0.0, 12);
      const slideDir = idx % 2 === 0 ? 1 : -1;
      const enterX = (1 - ease.expoOut(invLerp(0.0, 0.20, clt))) * 360 * slideDir;
      const tilt = (1 - ease.expoOut(invLerp(0.0, 0.24, clt))) * 0.08 * slideDir;

      // Rich vibrant background color-matched to each retail world!
      const bg = ctx.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H * 0.5, 1320);
      bg.addColorStop(0, card.bgTop);
      bg.addColorStop(1, card.bgBot);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      drawGrid(ctx, C.white, 0.06, 90, lt * 40, 0);
      drawFizzyBubbles(ctx, lt, 0.68);

      // Persistent clean top header so viewer ALWAYS knows this is Prodi Manajemen Ritel!
      ctx.save();
      ctx.textBaseline = 'middle';
      drawAutoPill(ctx, W / 2, 168, `MANAJEMEN RITEL  •  ${card.num}`, `24px ${F.bold}`, 3, 'rgba(255,255,255,0.16)', C.white, 34, 58, C.azure);
      ctx.restore();

      // ==================== GIANT POP-ART RETAIL STORE SIGNBOARD CARD ====================
      const cw = 900, ch = 1120;
      ctx.save();
      ctx.translate(W / 2 + enterX, H / 2 + 24);
      ctx.rotate(tilt);
      ctx.scale(clamp(popIn, 0.6, 1.15) * beatPulse, clamp(popIn, 0.6, 1.15) * beatPulse);

      // Card soft drop shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
      ctx.shadowBlur = 55;
      ctx.shadowOffsetY = 24;
      drawRoundedRect(ctx, -cw / 2, -ch / 2, cw, ch, 48);
      ctx.fillStyle = card.cardBg;
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Clip inside signboard card to render each store's unmistakable graphic fascia stripes!
      ctx.save();
      drawRoundedRect(ctx, -cw / 2, -ch / 2, cw, ch, 48);
      ctx.clip();

      if (card.style === 'minimarket') {
        // Iconic bold Red / Yellow / Blue horizontal tri-stripe fascia top & bottom!
        ctx.fillStyle = card.accent1; ctx.fillRect(-cw / 2, -ch / 2, cw, 56);
        ctx.fillStyle = card.accent2; ctx.fillRect(-cw / 2, -ch / 2 + 56, cw, 34);
        ctx.fillStyle = card.accent3; ctx.fillRect(-cw / 2, -ch / 2 + 90, cw, 36);
        // Bottom mirrored tri-stripe
        ctx.fillStyle = card.accent3; ctx.fillRect(-cw / 2, ch / 2 - 90, cw, 24);
        ctx.fillStyle = card.accent2; ctx.fillRect(-cw / 2, ch / 2 - 66, cw, 24);
        ctx.fillStyle = card.accent1; ctx.fillRect(-cw / 2, ch / 2 - 42, cw, 42);
      } else if (card.style === 'konbini') {
        // Iconic Sky-Blue #64C6FF + Crisp White Konbini Vertical Stripes top banner!
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-cw / 2, -ch / 2, cw, 118);
        for (let s = 0; s < 10; s++) {
          ctx.fillStyle = s % 2 === 0 ? C.azure : '#1689DB';
          ctx.fillRect(-cw / 2 + s * (cw / 10), -ch / 2, cw / 10 + 1, 44);
        }
        ctx.fillStyle = C.navy;
        ctx.fillRect(-cw / 2, ch / 2 - 74, cw, 74);
      } else if (card.style === 'gadget') {
        // Bold Modern Tech-Retail Diagonal Corner Slash (Cobalt + Crimson + #64C6FF)!
        ctx.fillStyle = card.accent1;
        ctx.beginPath(); ctx.moveTo(-cw / 2, -ch / 2); ctx.lineTo(cw / 2, -ch / 2); ctx.lineTo(cw / 2, -ch / 2 + 115); ctx.lineTo(-cw / 2, -ch / 2 + 165); ctx.closePath(); ctx.fill();
        ctx.fillStyle = card.accent2;
        ctx.fillRect(-cw / 2, -ch / 2 + 150, cw, 18);
        ctx.fillStyle = C.azure;
        ctx.fillRect(-cw / 2, ch / 2 - 68, cw, 68);
      } else if (card.style === 'supermarket') {
        // Fresh Supermarket Red + Green + Yellow Promo Ribbon Roof!
        ctx.fillStyle = card.accent1; ctx.fillRect(-cw / 2, -ch / 2, cw, 82);
        ctx.fillStyle = card.accent3; ctx.fillRect(-cw / 2, -ch / 2 + 82, cw, 22);
        ctx.fillStyle = card.accent2; ctx.fillRect(-cw / 2, -ch / 2 + 104, cw, 32);
        ctx.fillStyle = card.accent2; ctx.fillRect(-cw / 2, ch / 2 - 64, cw, 64);
      } else if (card.style === 'deptstore') {
        // Fashion Department Store Radiant Sunburst Backdrop!
        ctx.save();
        ctx.translate(0, -80);
        ctx.fillStyle = C.gold;
        ctx.globalAlpha = 0.14;
        for (let i = 0; i < 16; i++) {
          ctx.save();
          ctx.rotate((i / 16) * Math.PI * 2 + clt * 0.6);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(750, -34); ctx.lineTo(750, 34); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
        ctx.fillStyle = C.gold; ctx.fillRect(-cw / 2, -ch / 2, cw, 28);
        ctx.fillStyle = C.gold; ctx.fillRect(-cw / 2, ch / 2 - 28, cw, 28);
      } else {
        // VIP Member Card Glowing #64C6FF Edge + Subtle Gold Chip
        const vg = ctx.createRadialGradient(0, -100, 40, 0, 0, 620);
        vg.addColorStop(0, 'rgba(100, 198, 255, 0.34)');
        vg.addColorStop(1, 'rgba(6, 29, 74, 0)');
        ctx.fillStyle = vg;
        ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
        ctx.fillStyle = C.azure; ctx.fillRect(-cw / 2, -ch / 2, cw, 26);
        ctx.fillStyle = C.gold;  ctx.fillRect(-cw / 2, ch / 2 - 26, cw, 26);
      }
      ctx.restore();

      // Crisp Outer Signboard Border
      drawRoundedRect(ctx, -cw / 2, -ch / 2, cw, ch, 48);
      ctx.strokeStyle = card.style === 'vip' ? C.azure : 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 6;
      ctx.stroke();

      // 1) Short Retail Context Tag inside top of card
      ctx.textBaseline = 'middle';
      ctx.font = `24px ${F.mono}`;
      ctx.fillStyle = card.style === 'deptstore' || card.style === 'vip' ? C.gold : card.style === 'konbini' ? C.navy : '#475569';
      drawTrackedText(ctx, card.kicker, 0, -345, 4);

      // 2) HUGE BOLD RETAIL VECTOR ICON (230px diameter — impossible to miss!)
      const iconBob = Math.sin(clt * 10) * 8;
      drawBigRetailIcon(
        ctx,
        card.icon,
        0,
        -105 + iconBob,
        155,
        card.style === 'konbini' ? C.navy : card.accent1,
        card.style === 'konbini' ? C.white : card.accent2
      );

      // 3) COLOSSAL SIGNBOARD TITLE (94 - 146px Gotham Ultra!)
      ctx.save();
      ctx.font = `${card.titleSize}px ${F.ultra}`;
      ctx.fillStyle = card.titleCol;
      if (card.style === 'minimarket') {
        // Signature slight italic slant of iconic minimarket fascia lettering!
        ctx.transform(1, 0, -0.10, 1, 0, 0);
      }
      drawTrackedText(ctx, card.title, 0, 195, 5);
      ctx.restore();

      // 4) ONE BIG CLEAN 2-WORD SUB-PILL
      drawAutoPill(ctx, 0, 345, card.sub, `30px ${F.bold}`, 3, card.subBg, card.subFg, 42, 74);

      ctx.restore();

      // Bottom Dot Progress Stepper (shows 1..6 rhythm cleanly!)
      ctx.save();
      for (let d = 0; d < 6; d++) {
        const dx = W / 2 + (d - 2.5) * 44;
        const active = d === idx;
        ctx.fillStyle = active ? C.azure : 'rgba(255,255,255,0.32)';
        drawRoundedRect(ctx, dx - (active ? 18 : 8), 1660, active ? 36 : 16, 14, 7);
        ctx.fill();
      }
      ctx.restore();
    }

    // ==================== ACT 3: KAMPUS UIM FLAGSHIP REVEAL (6.533 - 8.400s) ====================
    _drawAct3Campus(ctx, t) {
      const { assets } = this;
      const lt = t - 6.533; // 0.00 -> 1.867s
      const wipe = ease.cubicInOut(invLerp(0.84, 1.28, lt));

      // Layer A: Updated Kampus 2 Front Facade (UNIVERSITAS INSAN MAHARDIKA yellow sign!)
      drawImageCover(ctx, assets.kampusDepan, 0, 0, W, H, 1.05 + lt * 0.05, 0.50, 0.36);

      // Layer B: Diagonal #64C6FF Glass Wipe into Gedung Kampus UIM Glass Reflection!
      if (wipe > 0.001) {
        ctx.save();
        const cutY = lerp(H + 260, -260, wipe);
        ctx.beginPath();
        ctx.moveTo(0, cutY + 140); ctx.lineTo(W, cutY - 140);
        ctx.lineTo(W, H + 400); ctx.lineTo(0, H + 400);
        ctx.closePath(); ctx.clip();
        drawImageCover(ctx, assets.kampusHoriz, 0, 0, W, H, 1.06 + (lt - 0.85) * 0.05, 0.50, 0.44);
        ctx.restore();

        if (wipe < 0.99) {
          ctx.save();
          const cutY2 = lerp(H + 260, -260, wipe);
          ctx.strokeStyle = C.azure; ctx.lineWidth = 14;
          ctx.beginPath(); ctx.moveTo(0, cutY2 + 140); ctx.lineTo(W, cutY2 - 140); ctx.stroke();
          ctx.restore();
        }
      }

      // Clean bottom gradient scrim
      const sg = ctx.createLinearGradient(0, H * 0.58, 0, H);
      sg.addColorStop(0, 'rgba(3, 17, 43, 0)');
      sg.addColorStop(0.55, 'rgba(3, 17, 43, 0.72)');
      sg.addColorStop(1, 'rgba(3, 17, 43, 0.95)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, H * 0.58, W, H * 0.42);

      // Top Campus Pill
      const pIn = ease.backOut(invLerp(0.06, 0.42, lt), 1.3);
      ctx.save();
      ctx.globalAlpha = clamp(pIn);
      drawAutoPill(ctx, W / 2, 160, '★  KAMPUS MODERN  •  UIM CIREBON', `21px ${F.bold}`, 3, 'rgba(255,255,255,0.95)', C.navy, 34, 58, C.azure);
      ctx.restore();

      // Swinging Luxury Retail Hang-Tag (top-right safe area!)
      const tagDrop = ease.backOut(invLerp(0.14, 0.62, lt), 1.3);
      const swing = Math.sin(lt * 4.6) * 0.085 * Math.exp(-lt * 0.4);
      ctx.save();
      ctx.translate(W - 190, 228);
      ctx.rotate(swing);
      ctx.scale(clamp(tagDrop), clamp(tagDrop));
      ctx.strokeStyle = C.crimson; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, 22); ctx.stroke();
      ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = 22;
      drawRoundedRect(ctx, -112, 10, 224, 152, 20);
      ctx.fillStyle = C.white; ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = C.azure; drawRoundedRect(ctx, -112, 10, 224, 34, 14); ctx.fill();
      ctx.fillStyle = C.navy; ctx.beginPath(); ctx.arc(0, 27, 7, 0, Math.PI * 2); ctx.fill();
      ctx.textBaseline = 'middle';
      ctx.font = `15px ${F.mono}`; ctx.fillStyle = C.azureDeep; drawTrackedText(ctx, 'PRODI S1', 0, 74, 3);
      ctx.font = `24px ${F.ultra}`; ctx.fillStyle = C.navy; drawTrackedText(ctx, 'MANAJEMEN', 0, 108, 1);
      ctx.fillStyle = C.crimson; drawTrackedText(ctx, 'RITEL', 0, 138, 4);
      ctx.restore();

      // Bottom Bold Campus Name Lockup
      const diP = ease.backOut(invLerp(0.10, 0.50, lt), 1.35);
      ctx.save();
      ctx.translate(W / 2, 1445 + (1 - diP) * 60);
      ctx.globalAlpha = clamp(diP);
      drawAutoPill(ctx, 0, -86, 'DI', `28px ${F.ultra}`, 6, C.azure, C.navy, 48, 54);
      ctx.textBaseline = 'middle';
      ctx.font = `78px ${F.ultra}`; ctx.fillStyle = C.white;
      drawTrackedText(ctx, 'UNIVERSITAS', 0, 2, 4);
      ctx.fillStyle = C.gold;
      drawTrackedText(ctx, 'INSAN MAHARDIKA', 0, 88, 3);
      ctx.restore();

      const flash = 1 - ease.expoOut(invLerp(0.0, 0.22, lt));
      if (flash > 0.01) {
        ctx.fillStyle = `rgba(100, 198, 255, ${flash * 0.85})`;
        ctx.fillRect(0, 0, W, H);
      }
    }

    // ==================== ACT 4A: KUITANSI HARGA — CLEAN BIG THERMAL RECEIPT (8.400 - 9.333s) ====================
    _drawAct4AReceipt(ctx, t) {
      const lt = t - 8.400; // 0.00 -> 0.933s
      const feedP = ease.expoOut(invLerp(0.0, 0.52, lt));

      const bg = ctx.createRadialGradient(W / 2, 520, 40, W / 2, 900, 1320);
      bg.addColorStop(0, C.white);
      bg.addColorStop(0.6, C.alabaster);
      bg.addColorStop(1, '#D7EFFF');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      drawGrid(ctx, C.azureDeep, 0.055, 90);
      drawFizzyBubbles(ctx, lt, 0.45);

      // Glowing #64C6FF Digital Receipt Printer Slot
      const slotY = 260;
      drawRoundedRect(ctx, 84, slotY - 24, W - 168, 48, 24);
      ctx.fillStyle = C.navy; ctx.fill();
      ctx.fillStyle = C.azure; ctx.fillRect(120, slotY - 5, W - 240, 10);

      ctx.save();
      ctx.beginPath(); ctx.rect(0, slotY + 2, W, H - slotY); ctx.clip();

      const recW = 830, recH = 1200;
      const rx = W / 2 - recW / 2;
      const ry = lerp(slotY - recH + 160, slotY + 30, feedP);

      // Paper Drop Shadow + Serrated Zig-Zag Tear Bottom Edge!
      ctx.save();
      ctx.shadowColor = 'rgba(5, 27, 68, 0.22)';
      ctx.shadowBlur = 45;
      ctx.shadowOffsetY = 22;
      ctx.fillStyle = C.white;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + recW, ry);
      ctx.lineTo(rx + recW, ry + recH - 24);
      const teeth = 27, tw = recW / teeth;
      for (let i = teeth; i >= 0; i--) {
        ctx.lineTo(rx + i * tw, ry + recH - (i % 2 === 0 ? 0 : 24));
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(100, 198, 255, 0.5)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Big Clean Receipt Header
      ctx.textBaseline = 'middle';
      ctx.font = `36px ${F.ultra}`;
      ctx.fillStyle = C.navy;
      drawTrackedText(ctx, 'KUITANSI MASA DEPAN', W / 2, ry + 92, 3);
      ctx.font = `22px ${F.mono}`;
      ctx.fillStyle = C.azureDeep;
      drawTrackedText(ctx, 'PRODI MANAJEMEN RITEL • UIM', W / 2, ry + 144, 2.5);

      ctx.strokeStyle = C.navy;
      ctx.setLineDash([12, 8]); ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(rx + 50, ry + 196); ctx.lineTo(rx + recW - 50, ry + 196); ctx.stroke();
      ctx.setLineDash([]);

      // ONLY 3 BIG, ULTRA-CLEAN, INSTANT-READ LINE ITEMS (ZERO clutter!)
      const rows = [
        ['OMNICHANNEL & MERCH', '✓ OK', 0.04],
        ['E-COMMERCE & MKT',    '✓ OK', 0.16],
        ['LOGISTICS & E-CRM',   '✓ OK', 0.28],
      ];
      for (let i = 0; i < rows.length; i++) {
        const [lbl, val, t0] = rows[i];
        const lp = ease.expoOut(invLerp(t0, t0 + 0.16, lt));
        if (lp <= 0.01) continue;
        const ly = ry + 296 + i * 142;
        ctx.save();
        ctx.globalAlpha = lp;
        ctx.font = `36px ${F.bold}`;
        ctx.fillStyle = C.navy;
        drawTrackedText(ctx, lbl, rx + 58, ly, 1.5, 'left');
        ctx.fillStyle = C.green;
        ctx.font = `36px ${F.ultra}`;
        drawTrackedText(ctx, val, rx + recW - 58, ly, 1, 'right');

        ctx.strokeStyle = 'rgba(5, 27, 68, 0.12)';
        ctx.beginPath(); ctx.moveTo(rx + 58, ly + 66); ctx.lineTo(rx + recW - 58, ly + 66); ctx.stroke();
        ctx.restore();
      }

      // BIG NAVY + GOLD + #64C6FF TOTAL STAMP slamming down clearly at lt=0.42s -> rings on 9.05s "CHA-CHING!"
      const totP = ease.backOut(invLerp(0.40, 0.62, lt), 1.55);
      const ching = 1 + 0.06 * impactDecay(t, 9.05, 11);
      if (totP > 0.01) {
        ctx.save();
        ctx.translate(W / 2, ry + 812);
        ctx.scale(totP * ching, totP * ching);
        drawRoundedRect(ctx, -365, -78, 730, 156, 28);
        ctx.fillStyle = C.navy; ctx.fill();
        ctx.strokeStyle = C.azure; ctx.lineWidth = 5; ctx.stroke();

        ctx.font = `22px ${F.mono}`;
        ctx.fillStyle = C.azure;
        drawTrackedText(ctx, 'TOTAL VALUE :: PRICELESS', 0, -34, 3);
        ctx.font = `46px ${F.ultra}`;
        ctx.fillStyle = C.gold;
        drawTrackedText(ctx, 'SIAP JADI BOSS RITEL! ★', 0, 24, 2);
        ctx.restore();
      }

      // Crisp EAN-13 Mini Barcode along bottom
      const bScale = 460 / BARCODE_BARS.totalW;
      for (const b of BARCODE_BARS.bars) {
        ctx.fillStyle = C.navy;
        ctx.fillRect(W / 2 - 230 + b.x * bScale, ry + 962, Math.max(1.5, b.w * bScale), 100);
      }
      ctx.font = `20px ${F.mono}`;
      ctx.fillStyle = C.navy;
      drawTrackedText(ctx, 'TETAP BEDA • UIM CIREBON', W / 2, ry + 1106, 5);

      ctx.restore();
      ctx.restore();
    }

    // ==================== ACT 4B: BARCODE-PRISM REWIND + 3D UIM LOGO EXPLOSION (9.333 - 10.267s) ====================
    _drawAct4BRewindAndExplode(ctx, t) {
      const lt = t - 9.333; // 0.00 -> 0.934s
      ctx.fillStyle = C.navyDeep;
      ctx.fillRect(0, 0, W, H);

      const scrubU = invLerp(0.06, 0.88, lt);
      const tBase = lerp(9.20, 0.96, Math.pow(scrubU, 1.25));
      const spread = lerp(0.5, 2.3, Math.sin(scrubU * Math.PI));
      const offsets = [-1.0, -0.5, 0.0, 0.5, 1.0];

      // 12 Variable-Width Vertical Barcode-Prism Strips scrubbing through the colorful Retail Brand Cards!
      const prismA = clamp(Math.sin(invLerp(0.04, 0.92, lt) * Math.PI) * 0.95);
      if (prismA > 0.02) {
        for (let b = 0; b < this.prismBufs.length; b++) {
          const tb = clamp(tBase + offsets[b] * spread, 0.96, 9.28);
          const bctx = this.prismBufs[b].getContext('2d');
          bctx.clearRect(0, 0, W, H);
          this._renderCoreScene(bctx, tb);
        }

        const weights = [0.06, 0.11, 0.05, 0.12, 0.08, 0.14, 0.06, 0.11, 0.09, 0.05, 0.08, 0.05];
        let curX = 0;
        ctx.save();
        ctx.globalAlpha = prismA * 0.58;
        for (let i = 0; i < weights.length; i++) {
          const sw = weights[i] * W;
          const bufIdx = Math.min(this.prismBufs.length - 1, Math.floor((i / weights.length) * this.prismBufs.length));
          const src = this.prismBufs[bufIdx];
          const shearY = ((i % 2 === 0 ? 1 : -1) * 95) * Math.sin(scrubU * Math.PI);

          ctx.save();
          ctx.beginPath(); ctx.rect(curX, 0, sw + 1, H); ctx.clip();
          ctx.drawImage(src, 0, shearY);
          ctx.fillStyle = i % 3 === 0 ? 'rgba(100,198,255,0.75)' : 'rgba(255,198,41,0.48)';
          ctx.fillRect(curX, 0, 4, H);
          ctx.restore();
          curX += sw;
        }
        ctx.restore();
      }

      // Luminous #64C6FF radial vortex glow
      const vg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 840);
      vg.addColorStop(0, 'rgba(100, 198, 255, 0.48)');
      vg.addColorStop(0.45, 'rgba(5, 27, 68, 0.35)');
      vg.addColorStop(1, 'rgba(3, 17, 43, 0.72)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);

      // Sweeping #64C6FF + Crimson Laser line shooting upwards as time rewinds!
      const laserY = lerp(H - 220, 220, scrubU);
      ctx.save();
      const lg = ctx.createLinearGradient(0, laserY - 40, 0, laserY + 40);
      lg.addColorStop(0, 'rgba(100,198,255,0)');
      lg.addColorStop(0.5, 'rgba(100,198,255,0.85)');
      lg.addColorStop(1, 'rgba(100,198,255,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, laserY - 40, W, 80);
      ctx.fillStyle = C.crimsonBright; ctx.fillRect(0, laserY - 2, W, 4);
      ctx.restore();

      // 3D UIM LOGO SHARD EXPLOSION -> BULLET-TIME SUSPENSION -> MAGNETIC PULL INTO ACT 5!
      let scatter;
      if (lt < 0.26) scatter = ease.expoOut(lt / 0.26);
      else if (lt < 0.68) scatter = 1.0 + Math.sin((lt - 0.26) * 4.8) * 0.06;
      else scatter = lerp(1.0, 0.40, ease.expoIn((lt - 0.68) / 0.25));

      const swirl = lt * 2.4;
      const sealR = this._getHeroSealRect();
      const wmR = this._getHeroWordmarkRect();
      this._draw3DLogoShards(ctx, this.sealShards, sealR.cx, sealR.cy, sealR.w, sealR.h, scatter, swirl, true);
      this._draw3DLogoShards(ctx, this.wmShards, wmR.cx, wmR.cy, wmR.w, wmR.h, scatter * 1.12, -swirl * 0.85, false);

      if (lt < 0.34) {
        const ep = ease.expoOut(lt / 0.34);
        ctx.save();
        ctx.strokeStyle = C.azure; ctx.lineWidth = (1 - ep) * 18 + 2; ctx.globalAlpha = 1 - ep;
        ctx.beginPath(); ctx.arc(W / 2, H / 2, ep * 640, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Clean Rewind HUD
      const hudA = clamp(Math.sin(invLerp(0.05, 0.88, lt) * Math.PI) * 1.4);
      if (hudA > 0.02) {
        ctx.save();
        ctx.globalAlpha = hudA;
        drawAutoPill(ctx, 215, 166, '◄◄  SCAN REW 6×', `21px ${F.mono}`, 2.5, C.crimson, C.white, 26, 54);
        const sec = Math.floor(tBase), frm = Math.floor((tBase - sec) * FPS);
        drawAutoPill(ctx, W - 205, 166, `00:0${sec}:${String(frm).padStart(2, '0')}`, `22px ${F.mono}`, 3, 'rgba(3,17,43,0.88)', C.azure, 26, 54, C.azure);
        ctx.restore();
      }
    }

    _getHeroSealRect() {
      return { cx: W / 2 - 210, cy: 420, w: 226, h: 226 };
    }

    _getHeroWordmarkRect() {
      return { cx: W / 2 + 126, cy: 420, w: 392, h: 220 };
    }

    _draw3DLogoShards(ctx, shards, targetCx, targetCy, targetW, targetH, scatter, swirlAngle, drawLinks) {
      const fov = 900, spreadX = 480, spreadY = 640;
      const projected = [];
      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        const localSc = clamp(scatter * (1 + s.delay * 0.78));
        const tx = targetCx + s.nx * targetW;
        const ty = targetCy + s.ny * targetH;
        const ang = swirlAngle * s.swirl * localSc;
        const ox = (s.ex * Math.cos(ang) - s.ey * Math.sin(ang)) * spreadX * localSc;
        const oy = (s.ex * Math.sin(ang) + s.ey * Math.cos(ang)) * spreadY * localSc;
        const oz = s.ez * 2.1 * localSc;
        const z = 4.2 + oz;
        if (z <= 0.3) continue;
        const scale = fov / (z * 214);
        const px = lerp(tx, W / 2 + ox, localSc * 0.78) + (tx - W / 2) * (scale - 1) * localSc * 0.4;
        const py = lerp(ty, H / 2 + oy, localSc * 0.78) + (ty - H / 2) * (scale - 1) * localSc * 0.4;
        const tileSz = (targetW / 26) * s.sizeMul * clamp(scale, 0.45, 2.3);
        projected.push({ px, py, z, tileSz, col: s.col, rot: s.spin * localSc, shape: s.shape });
      }
      projected.sort((a, b) => b.z - a.z);

      if (drawLinks && scatter > 0.22) {
        ctx.save();
        ctx.strokeStyle = C.azure; ctx.lineWidth = 1.4;
        ctx.globalAlpha = clamp(scatter * 0.32, 0, 0.32);
        ctx.beginPath();
        for (let i = 0; i < projected.length - 12; i += 8) {
          const a = projected[i], b = projected[i + 6];
          if (Math.hypot(a.px - b.px, a.py - b.py) < 170) { ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); }
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      for (const p of projected) {
        ctx.save();
        ctx.translate(p.px, p.py); ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.globalAlpha = clamp(1.25 - p.z * 0.11, 0.38, 1.0);
        if (p.shape === 0) ctx.fillRect(-p.tileSz / 2, -p.tileSz / 2, p.tileSz, p.tileSz);
        else {
          ctx.beginPath();
          ctx.moveTo(0, -p.tileSz * 0.65); ctx.lineTo(p.tileSz * 0.65, 0);
          ctx.lineTo(0, p.tileSz * 0.65); ctx.lineTo(-p.tileSz * 0.65, 0);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // ==================== ACT 5 & 6: CLEAN, AIRY, JOYFUL GRAND FINALE (10.267 - 15.000s) ====================
    _drawAct5And6(ctx, t) {
      const { assets } = this;
      const lt = t - 10.267; // 0.00 -> 4.733s
      const reassemble = ease.expoOut(invLerp(0.0, 0.40, lt));
      const shardRem = 1 - reassemble;
      const logoAlpha = ease.expoOut(invLerp(0.18, 0.44, lt));
      const dropHit = impactDecay(t, 10.267, 9.5);
      const bounce = 1 + 0.015 * Math.abs(Math.sin((lt / BEAT) * Math.PI));
      const outroClose = ease.expoIn(invLerp(4.08, 4.70, lt));

      // Vibrant sunlit Midnight Navy -> Electric #64C6FF Soda-Pop Chorus Glow!
      const bg = ctx.createRadialGradient(W / 2, 440, 40, W / 2, 860, 1450);
      bg.addColorStop(0, '#146EC7');
      bg.addColorStop(0.46, '#072E70');
      bg.addColorStop(1, C.navyDeep);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Soft UIM Campus glass backdrop
      ctx.save();
      ctx.globalAlpha = 0.14 * reassemble;
      drawImageCover(ctx, assets.kampusDepan, 0, 0, W, H, 1.06 + lt * 0.015, 0.50, 0.42);
      ctx.restore();

      // Electric #64C6FF atmospheric spotlight
      const halo = ctx.createRadialGradient(W / 2, 440, 20, W / 2, 440, 680);
      halo.addColorStop(0, `rgba(100, 198, 255, ${0.40 * reassemble})`);
      halo.addColorStop(0.55, `rgba(255, 198, 41, ${0.12 * reassemble})`);
      halo.addColorStop(1, 'rgba(3, 17, 43, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      drawGrid(ctx, C.azure, 0.05, 90);
      drawFizzyBubbles(ctx, lt, 0.88 * reassemble * (1 - outroClose));

      // Dual #64C6FF + Gold Shockwave on 10.267s Chorus Drop!
      if (lt < 0.82) {
        const sw = ease.expoOut(invLerp(0.0, 0.78, lt));
        ctx.save();
        ctx.strokeStyle = C.azure; ctx.lineWidth = (1 - sw) * 16 + 2; ctx.globalAlpha = (1 - sw) * 0.85;
        ctx.beginPath(); ctx.arc(W / 2, 420, sw * 760, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = C.gold; ctx.lineWidth = (1 - sw) * 9 + 1; ctx.globalAlpha = (1 - sw) * 0.65;
        ctx.beginPath(); ctx.arc(W / 2, 420, sw * 560, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // ==================== UNIFIED OFFICIAL UIM LOGO CARD ====================
      const sealR = this._getHeroSealRect();
      const wmR = this._getHeroWordmarkRect();
      const cardPop = ease.backOut(invLerp(0.16, 0.52, lt), 1.3);
      const cardW = 790, cardH = 290;

      if (cardPop > 0.01) {
        ctx.save();
        ctx.translate(W / 2, sealR.cy);
        ctx.scale(cardPop * bounce, cardPop * bounce);
        ctx.shadowColor = 'rgba(0,0,0,0.34)'; ctx.shadowBlur = 46; ctx.shadowOffsetY = 14;
        drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 40);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.98)'; ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = C.azure; ctx.lineWidth = 6; ctx.stroke();

        ctx.globalAlpha = logoAlpha;
        if (assets.logoSeal) ctx.drawImage(assets.logoSeal, sealR.cx - W / 2 - sealR.w / 2, -sealR.h / 2, sealR.w, sealR.h);
        if (assets.logoWordmarkNavy) ctx.drawImage(assets.logoWordmarkNavy, wmR.cx - W / 2 - wmR.w / 2, -wmR.h / 2, wmR.w, wmR.h);

        // Specular #64C6FF glint pass across brand pill (lt 1.1s -> 2.3s)
        if (lt >= 1.1 && lt <= 2.35) {
          const sp = ease.cubicInOut(invLerp(1.1, 2.35, lt));
          ctx.save();
          drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 40);
          ctx.clip();
          const gx = lerp(-cardW * 0.72, cardW * 0.72, sp);
          const gl = ctx.createLinearGradient(gx - 120, -cardH / 2, gx + 120, cardH / 2);
          gl.addColorStop(0, 'rgba(100,198,255,0)');
          gl.addColorStop(0.5, 'rgba(100,198,255,0.44)');
          gl.addColorStop(1, 'rgba(100,198,255,0)');
          ctx.fillStyle = gl; ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
          ctx.restore();
        }
        ctx.restore();
      }

      if (shardRem > 0.01) {
        const sc = shardRem * 0.40;
        ctx.save();
        ctx.globalAlpha = clamp(shardRem * 1.8);
        this._draw3DLogoShards(ctx, this.sealShards, sealR.cx, sealR.cy, sealR.w, sealR.h, sc, shardRem * 1.3, false);
        this._draw3DLogoShards(ctx, this.wmShards, wmR.cx, wmR.cy, wmR.w, wmR.h, sc * 1.1, -shardRem * 1.1, false);
        ctx.restore();
      }

      // ==================== CLEAN, AIRY, HIGH-IMPACT HERO LOCKUP (ZERO CLUTTER!) ====================
      const tP = ease.expoOut(invLerp(0.14, 0.64, lt));
      ctx.save();
      ctx.translate(W / 2, 0);
      ctx.globalAlpha = tP;

      // 1) Electric #64C6FF Pill: "▶ AYO KULIAH"
      drawAutoPill(ctx, 0, 680, '▶  AYO KULIAH', `36px ${F.ultra}`, 6, C.azure, C.navy, 52, 74);

      // 2) Colossal Stacked Title: "MANAJEMEN" + "RITEL"
      const scHero = (1 + 0.04 * dropHit) * bounce;
      ctx.save();
      ctx.translate(0, 845);
      ctx.scale(scHero, scHero);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.36)'; ctx.shadowBlur = 24;
      ctx.textBaseline = 'middle';
      ctx.font = `126px ${F.ultra}`;
      ctx.fillStyle = C.white;
      drawTrackedText(ctx, 'MANAJEMEN', 0, 0, 5);

      const rg = ctx.createLinearGradient(-340, 80, 340, 220);
      rg.addColorStop(0, C.azureBright);
      rg.addColorStop(0.5, C.azure);
      rg.addColorStop(1, '#A3E2FF');
      ctx.font = `168px ${F.ultra}`;
      ctx.fillStyle = rg;
      drawTrackedText(ctx, 'RITEL', 0, 152, 16);
      ctx.restore();

      // 3) Luminous Gold Institutional Line
      const rlW = 760 * tP;
      const dg = ctx.createLinearGradient(-rlW / 2, 0, rlW / 2, 0);
      dg.addColorStop(0, 'rgba(100,198,255,0)');
      dg.addColorStop(0.25, C.azure);
      dg.addColorStop(0.5, C.gold);
      dg.addColorStop(0.75, C.azure);
      dg.addColorStop(1, 'rgba(100,198,255,0)');
      ctx.fillStyle = dg;
      ctx.fillRect(-rlW / 2, 1110, rlW, 3.5);

      ctx.textBaseline = 'middle';
      ctx.font = `34px ${F.bold}`;
      ctx.fillStyle = C.gold;
      drawTrackedText(ctx, 'DI UNIVERSITAS INSAN MAHARDIKA', 0, 1172, 3);

      // 4) Clean UIM Campus Tagline Stamp
      ctx.font = `24px ${F.mono}`;
      ctx.fillStyle = C.azureBright;
      drawTrackedText(ctx, '★  TETAP BEDA  •  UIM CIREBON  ★', 0, 1265, 4);

      // 5) Bouncy High-Conversion Social CTA Pill!
      const ctaPop = ease.backOut(invLerp(0.40, 0.90, lt), 1.4);
      const ctaPulse = 1 + 0.03 * Math.sin((lt / BEAT) * Math.PI * 2);
      ctx.save();
      ctx.translate(0, 1425);
      ctx.scale(clamp(ctaPop) * ctaPulse, clamp(ctaPop) * ctaPulse);
      ctx.shadowColor = 'rgba(100, 198, 255, 0.6)'; ctx.shadowBlur = 34;
      drawRoundedRect(ctx, -330, -48, 660, 96, 48);
      ctx.fillStyle = C.white; ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = C.azure; ctx.lineWidth = 5; ctx.stroke();
      ctx.font = `34px ${F.ultra}`;
      ctx.fillStyle = C.navy;
      drawTrackedText(ctx, 'YUK DAFTAR SEKARANG! ↗', 0, 2, 4);
      ctx.restore();

      ctx.restore();

      // ==================== ACT 6: BARCODE-SHUTTER OUTRO (14.35 - 15.00s) ====================
      if (outroClose > 0.001) {
        const slats = 10, sw = W / slats;
        ctx.save();
        for (let i = 0; i < slats; i++) {
          const wClose = sw * outroClose;
          ctx.fillStyle = C.navyDeep;
          ctx.fillRect(i * sw, 0, wClose + 1, H);
          if (outroClose < 0.96) {
            ctx.fillStyle = C.azure;
            ctx.globalAlpha = 1 - outroClose;
            ctx.fillRect(i * sw + wClose, 0, 4, H);
            ctx.globalAlpha = 1;
          }
        }
        ctx.restore();
      }
    }

    // ==================== DISPATCH & POST-FX ====================
    _renderCoreScene(ctx, t) {
      const tc = clamp(t, 0, DURATION);
      if (tc < 0.933) this._drawAct0(ctx, tc);
      else if (tc < 2.800) this._drawAct1(ctx, tc);
      else if (tc < 6.533) this._drawAct2RetailCards(ctx, tc);
      else if (tc < 8.400) this._drawAct3Campus(ctx, tc);
      else if (tc < 9.333) this._drawAct4AReceipt(ctx, tc);
      else this._drawAct5And6(ctx, tc);
    }

    _actStartFor(t) {
      const cuts = [0, 0.933, 2.800, 3.422, 4.044, 4.666, 5.288, 5.910, 6.533, 8.400, 9.333, 10.267];
      let s = 0;
      for (const c of cuts) if (t >= c) s = c;
      return s;
    }

    _isHighMotion(t) {
      return (
        (t >= 0.65 && t <= 1.15) ||
        (t >= 2.60 && t <= 3.05) ||
        (t >= 6.40 && t <= 6.80) ||
        (t >= 7.35 && t <= 7.85) ||
        (t >= 8.40 && t <= 8.85) ||
        (t >= 10.27 && t <= 10.65)
      );
    }

    _computeImpact(t) {
      const hits = [0.30, 0.933, 2.800, 3.422, 4.044, 4.666, 5.288, 5.910, 6.533, 9.050, 9.333, 10.267];
      let e = 0;
      for (const h of hits) e = Math.max(e, impactDecay(t, h, 14.0));
      if (t >= 9.333 && t < 10.267) e = Math.max(e, 0.52);
      return clamp(e);
    }

    _renderInstant(ctx, t) {
      if (t >= 9.333 && t < 10.267) this._drawAct4BRewindAndExplode(ctx, t);
      else this._renderCoreScene(ctx, t);
    }

    renderAtTime(t) {
      const tc = clamp(t, 0, DURATION);
      const outCtx = this.ctx;
      const sctx = this.sceneBuf.getContext('2d');

      const actStart = this._actStartFor(tc);
      if (this.highQuality && this._isHighMotion(tc) && (tc - actStart) > 0.012) {
        const actx = this.accumBuf.getContext('2d');
        const subs = [-0.010, -0.005, 0.0];
        const alphas = [1.0, 0.50, 0.48];
        actx.globalAlpha = 1; actx.fillStyle = '#000'; actx.fillRect(0, 0, W, H);
        for (let i = 0; i < subs.length; i++) {
          const ts = Math.max(actStart, clamp(tc + subs[i], 0, DURATION));
          this._renderInstant(sctx, ts);
          actx.globalAlpha = alphas[i];
          actx.drawImage(this.sceneBuf, 0, 0);
        }
        actx.globalAlpha = 1;
        sctx.drawImage(this.accumBuf, 0, 0);
      } else {
        this._renderInstant(sctx, tc);
      }

      // Subtle playful pop micro-bounce
      const impact = this._computeImpact(tc);
      const frameIdx = Math.round(tc * FPS);
      const r = mulberry32(frameIdx * 6133 + 29);
      const mag = impact * (tc >= 9.333 && tc < 10.267 ? 6.5 : 3.2);
      const shX = (r() - 0.5) * 2 * mag;
      const shY = (r() - 0.5) * 2 * mag;
      const pad = mag > 0.4 ? 1 + (mag / W) * 2.2 : 1;

      outCtx.save();
      outCtx.fillStyle = C.navyDeep;
      outCtx.fillRect(0, 0, W, H);
      outCtx.translate(W / 2 + shX, H / 2 + shY);
      outCtx.scale(pad, pad);
      outCtx.drawImage(this.sceneBuf, -W / 2, -H / 2);
      outCtx.restore();

      const isLight = tc < 2.78 || (tc >= 8.400 && tc < 9.333);
      if (!isLight && tc < 14.92) {
        const bctx = this.bloomBuf.getContext('2d');
        bctx.save();
        bctx.clearRect(0, 0, this.bloomBuf.width, this.bloomBuf.height);
        bctx.filter = 'blur(8px) brightness(1.12)';
        bctx.drawImage(this.sceneBuf, 0, 0, this.bloomBuf.width, this.bloomBuf.height);
        bctx.restore();
        outCtx.save();
        outCtx.globalCompositeOperation = 'screen';
        outCtx.globalAlpha = tc >= 9.333 && tc < 10.267 ? 0.28 : 0.14;
        outCtx.drawImage(this.bloomBuf, 0, 0, W, H);
        outCtx.restore();
      }

      outCtx.save();
      const vig = outCtx.createRadialGradient(W / 2, H / 2, W * 0.45, W / 2, H / 2, H * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, isLight ? 'rgba(5,27,68,0.09)' : 'rgba(2,10,28,0.34)');
      outCtx.fillStyle = vig;
      outCtx.fillRect(0, 0, W, H);
      outCtx.restore();

      if (tc < 14.94) {
        const gx = Math.floor(r() * 256), gy = Math.floor(r() * 256);
        outCtx.save();
        outCtx.globalCompositeOperation = 'overlay';
        outCtx.globalAlpha = 0.024;
        outCtx.translate(-gx, -gy);
        outCtx.fillStyle = outCtx.createPattern(this.grainTile, 'repeat');
        outCtx.fillRect(gx, gy, W, H);
        outCtx.restore();
      }

      if (tc >= 14.96) {
        outCtx.fillStyle = C.navyDeep;
        outCtx.fillRect(0, 0, W, H);
      }
    }

    renderFrame(frameIndex) {
      this.renderAtTime(clamp(frameIndex / FPS, 0, DURATION));
    }
  }

  global.MotionEngineRitel = MotionEngineRitel;
  global.MOTION_RITEL_CONFIG = { W, H, FPS, DURATION, TOTAL_FRAMES };
})(window);
