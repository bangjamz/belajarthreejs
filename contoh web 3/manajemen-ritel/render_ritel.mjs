#!/usr/bin/env node
/**
 * Zero-dependency frame-accurate 1080x1920 @ 30fps renderer for Prodi Manajemen Ritel UIM:
 *   Output: uim-manajemen-ritel-reels-9x16.mp4 (H.264 High bt709 + 48kHz Stereo AAC)
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJ_DIR = __dirname;
const SHARED_ASSETS = path.resolve(PROJ_DIR, '..', 'v2', 'assets');
const FONTS_DIR = path.join(os.homedir(), 'Library', 'Fonts');
const PREVIEW_DIR = path.join(PROJ_DIR, '_preview_frames');
const AUDIO_PATH = path.join(PROJ_DIR, 'audio_ritel.wav');
const OUT_MP4 = path.join(PROJ_DIR, 'uim-manajemen-ritel-reels-9x16.mp4');
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const W = 1080;
const H = 1920;
const TOTAL_FRAMES = 450;
const EXPECTED_BYTES = W * H * 4;

fs.mkdirSync(PREVIEW_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.wav': 'audio/wav',
  '.png': 'image/png',
  '.otf': 'font/otf',
  '.ttf': 'font/ttf',
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

console.log('Starting FFmpeg 1080x1920 @ 30fps encoder...');
const ffmpeg = spawn('ffmpeg', [
  '-y',
  '-f', 'rawvideo',
  '-pix_fmt', 'rgba',
  '-s', `${W}x${H}`,
  '-r', '30',
  '-i', 'pipe:0',
  '-i', AUDIO_PATH,
  '-c:v', 'libx264',
  '-profile:v', 'high',
  '-level:v', '4.2',
  '-preset', 'medium',
  '-crf', '16',
  '-pix_fmt', 'yuv420p',
  '-colorspace', 'bt709',
  '-color_primaries', 'bt709',
  '-color_trc', 'bt709',
  '-c:a', 'aac',
  '-b:a', '256k',
  '-ar', '48000',
  '-shortest',
  '-movflags', '+faststart',
  OUT_MP4,
], { stdio: ['pipe', 'ignore', 'pipe'] });

let ffErr = '';
ffmpeg.stderr.on('data', (d) => { ffErr += d.toString(); });

let frames = 0;
const t0 = Date.now();
let chromeProc = null;

function writeFrame(buf) {
  return new Promise((res, rej) => {
    if (!ffmpeg.stdin.writable) return rej(new Error('ffmpeg stdin closed'));
    const ok = ffmpeg.stdin.write(buf, (err) => (err ? rej(err) : null));
    if (ok) res(); else ffmpeg.stdin.once('drain', res);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = (req.url || '/').split('?')[0];

    if (req.method === 'GET' && urlPath.startsWith('/fonts/')) {
      const fname = path.basename(decodeURIComponent(urlPath.slice('/fonts/'.length)));
      const fp = path.join(FONTS_DIR, fname);
      if (fs.existsSync(fp)) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fname).toLowerCase()] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
      } else { res.writeHead(404); res.end('no font'); }
      return;
    }

    if (req.method === 'GET' && urlPath.startsWith('/shared-assets/')) {
      const fname = path.basename(decodeURIComponent(urlPath.slice('/shared-assets/'.length)));
      const fp = path.join(SHARED_ASSETS, fname);
      if (fs.existsSync(fp)) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fname).toLowerCase()] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
      } else { res.writeHead(404); res.end('no asset'); }
      return;
    }

    if (req.method === 'POST' && urlPath.startsWith('/frame/')) {
      const buf = await readBody(req);
      if (buf.length !== EXPECTED_BYTES) throw new Error(`Bad frame bytes: ${buf.length}`);
      await writeFrame(buf);
      frames++;
      if (frames % 45 === 0 || frames === TOTAL_FRAMES) {
        const el = ((Date.now() - t0) / 1000).toFixed(1);
        console.log(`  [ritel 9:16] ${frames}/${TOTAL_FRAMES} (${Math.round((frames / TOTAL_FRAMES) * 100)}%) — ${el}s`);
      }
      res.writeHead(200); res.end('ok');
      return;
    }

    if (req.method === 'POST' && urlPath.startsWith('/preview/')) {
      const name = path.basename(urlPath);
      const buf = await readBody(req);
      fs.writeFileSync(path.join(PREVIEW_DIR, `frame_${name}.png`), buf);
      res.writeHead(200); res.end('ok');
      return;
    }

    if (req.method === 'POST' && urlPath === '/done') {
      res.writeHead(200); res.end('bye');
      ffmpeg.stdin.end();
      if (chromeProc) chromeProc.kill('SIGTERM');
      server.close();
      return;
    }

    if (req.method === 'POST' && urlPath === '/error') {
      const msg = (await readBody(req)).toString();
      console.error('Browser error:', msg);
      res.writeHead(200); res.end('err');
      ffmpeg.kill('SIGTERM');
      if (chromeProc) chromeProc.kill('SIGTERM');
      server.close();
      process.exit(1);
    }

    const cleanRel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const resolved = path.resolve(PROJ_DIR, cleanRel);
    if (resolved.startsWith(PROJ_DIR) && fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      res.writeHead(200, { 'Content-Type': MIME[path.extname(resolved).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(resolved).pipe(res);
    } else {
      res.writeHead(404); res.end('not found');
    }
  } catch (err) {
    console.error(err);
    res.writeHead(500); res.end(String(err));
  }
});

ffmpeg.on('close', (code) => {
  if (code !== 0) {
    console.error(`FFmpeg failed (${code}): ${ffErr}`);
    process.exit(code || 1);
  }
  const mb = (fs.statSync(OUT_MP4).size / (1024 * 1024)).toFixed(2);
  console.log(`\nSUCCESS! Exported ${OUT_MP4} (${mb} MB)`);

  const sheet = path.join(PREVIEW_DIR, 'contact_sheet_ritel.png');
  const cs = spawn('ffmpeg', [
    '-y',
    '-pattern_type', 'glob',
    '-i', path.join(PREVIEW_DIR, 'frame_*.png'),
    '-vf', 'scale=270:480,tile=8x2',
    sheet,
  ], { stdio: 'ignore' });
  cs.on('close', () => {
    console.log(`Contact sheet saved: ${sheet}`);
    process.exit(0);
  });
});

server.listen(0, '127.0.0.1', () => {
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/?render=1`;
  console.log(`Render server on ${url}`);
  chromeProc = spawn(CHROME_BIN, [
    '--headless=new',
    '--disable-gpu-sandbox',
    '--no-sandbox',
    `--window-size=${W},${H}`,
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--mute-audio',
    url,
  ], { stdio: ['ignore', 'ignore', 'ignore'] });
});
