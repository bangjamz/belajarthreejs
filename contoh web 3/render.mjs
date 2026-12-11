#!/usr/bin/env node
/**
 * Zero-dependency frame-accurate 1920x1080 @ 30fps renderer:
 *   Local HTTP server (with ~/Library/Fonts) + Headless Chrome + FFmpeg pipe
 * Outputs:
 *   ayo-kuliah-informatika-unima.mp4  (YouTube-ready H.264 + 48kHz AAC)
 *   _preview_frames/*.png             (Keyframes + contact sheet for QA)
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = __dirname;
const FONTS_DIR = path.join(os.homedir(), 'Library', 'Fonts');
const PREVIEW_DIR = path.join(PROJECT_DIR, '_preview_frames');
const AUDIO_PATH = path.join(PROJECT_DIR, 'audio.wav');
const OUTPUT_MP4 = path.join(PROJECT_DIR, 'ayo-kuliah-informatika-unima.mp4');
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const TOTAL_FRAMES = 450;
const EXPECTED_BYTES = 1920 * 1080 * 4;

fs.mkdirSync(PREVIEW_DIR, { recursive: true });

if (!fs.existsSync(AUDIO_PATH)) {
  console.error('Missing audio.wav! Run `python3 synth_audio.py` first.');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.wav': 'audio/wav',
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

// Spawn FFmpeg receiving raw RGBA frames on stdin + synthesized audio.wav
const ffmpegArgs = [
  '-y',
  '-f', 'rawvideo',
  '-pix_fmt', 'rgba',
  '-s', '1920x1080',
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
  OUTPUT_MP4,
];

console.log('Starting FFmpeg encoder...');
const ffmpeg = spawn('ffmpeg', ffmpegArgs, { stdio: ['pipe', 'inherit', 'pipe'] });
let ffmpegErr = '';
ffmpeg.stderr.on('data', (d) => { ffmpegErr += d.toString(); });

let framesReceived = 0;
const tStart = Date.now();
let chromeProc = null;
let server = null;

function writeToFfmpeg(buf) {
  return new Promise((resolve, reject) => {
    if (!ffmpeg.stdin.writable) return reject(new Error('ffmpeg stdin closed'));
    const ok = ffmpeg.stdin.write(buf, (err) => (err ? reject(err) : null));
    if (ok) resolve();
    else ffmpeg.stdin.once('drain', resolve);
  });
}

server = http.createServer(async (req, res) => {
  try {
    const urlPath = (req.url || '/').split('?')[0];

    // Serve font files from ~/Library/Fonts safely
    if (req.method === 'GET' && urlPath.startsWith('/fonts/')) {
      const fname = path.basename(decodeURIComponent(urlPath.slice('/fonts/'.length)));
      const fpath = path.join(FONTS_DIR, fname);
      if (fs.existsSync(fpath)) {
        const ext = path.extname(fname).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(fpath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Font not found');
      }
      return;
    }

    // Receive raw 1920x1080 RGBA frame
    if (req.method === 'POST' && urlPath.startsWith('/frame/')) {
      const idx = parseInt(urlPath.slice('/frame/'.length), 10);
      const buf = await readBody(req);
      if (buf.length !== EXPECTED_BYTES) {
        throw new Error(`Frame ${idx} wrong byte size: ${buf.length} != ${EXPECTED_BYTES}`);
      }
      await writeToFfmpeg(buf);
      framesReceived++;
      if (framesReceived % 30 === 0 || framesReceived === TOTAL_FRAMES) {
        const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
        const pct = ((framesReceived / TOTAL_FRAMES) * 100).toFixed(0);
        console.log(`Rendered frame ${framesReceived}/${TOTAL_FRAMES} (${pct}%) — ${elapsed}s elapsed`);
      }
      res.writeHead(200);
      res.end('ok');
      return;
    }

    // Receive PNG keyframe snapshot for visual QA
    if (req.method === 'POST' && urlPath.startsWith('/preview/')) {
      const name = path.basename(urlPath.slice('/preview/'.length));
      const buf = await readBody(req);
      fs.writeFileSync(path.join(PREVIEW_DIR, `frame_${name}.png`), buf);
      res.writeHead(200);
      res.end('ok');
      return;
    }

    if (req.method === 'POST' && urlPath === '/done') {
      res.writeHead(200);
      res.end('bye');
      console.log(`All ${framesReceived} frames streamed! Finalizing MP4...`);
      ffmpeg.stdin.end();
      if (chromeProc) chromeProc.kill('SIGTERM');
      server.close();
      return;
    }

    if (req.method === 'POST' && urlPath === '/error') {
      const msg = (await readBody(req)).toString();
      console.error('Browser render error:', msg);
      res.writeHead(200);
      res.end('err');
      ffmpeg.kill('SIGTERM');
      if (chromeProc) chromeProc.kill('SIGTERM');
      server.close();
      process.exit(1);
    }

    // Serve static project files
    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const fpath = path.join(PROJECT_DIR, path.basename(rel));
    if (fs.existsSync(fpath) && fs.statSync(fpath).isFile()) {
      const ext = path.extname(fpath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fpath).pipe(res);
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  } catch (err) {
    console.error('Server error:', err);
    res.writeHead(500);
    res.end(String(err));
  }
});

ffmpeg.on('close', (code) => {
  if (code !== 0) {
    console.error(`FFmpeg exited with code ${code}\n${ffmpegErr}`);
    process.exit(code || 1);
  }
  const sizeMB = (fs.statSync(OUTPUT_MP4).size / (1024 * 1024)).toFixed(2);
  console.log(`\nSUCCESS! Exported ${OUTPUT_MP4} (${sizeMB} MB)`);

  // Build 6x3 contact sheet from saved preview frames for fast Creative Director review
  const sheetOut = path.join(PREVIEW_DIR, 'contact_sheet.png');
  const cs = spawn('ffmpeg', [
    '-y',
    '-pattern_type', 'glob',
    '-i', path.join(PREVIEW_DIR, 'frame_*.png'),
    '-vf', 'scale=480:270,tile=6x3',
    sheetOut,
  ], { stdio: 'ignore' });
  cs.on('close', () => {
    console.log(`Contact sheet saved: ${sheetOut}`);
    process.exit(0);
  });
});

server.listen(0, '127.0.0.1', () => {
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/?render=1`;
  console.log(`Local render server listening on ${url}`);
  console.log('Launching Headless Chrome...');
  chromeProc = spawn(CHROME_BIN, [
    '--headless=new',
    '--disable-gpu-sandbox',
    '--no-sandbox',
    '--window-size=1920,1080',
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--mute-audio',
    url,
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  chromeProc.stderr.on('data', (d) => {
    const s = d.toString();
    if (s.includes('CONSOLE') || s.includes('ERROR')) {
      process.stderr.write(`[chrome] ${s}`);
    }
  });
});
