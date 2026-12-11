#!/usr/bin/env node
/**
 * Dual-Format Frame-Accurate Renderer for UIM Informatika V2 ("TETAP BEDA"):
 *   1. 16:9 YouTube Landscape (1920x1080 @ 30fps) -> uim-informatika-v2-youtube-16x9.mp4
 *   2. 9:16 Reels / WA Status (1080x1920 @ 30fps) -> uim-informatika-v2-reels-9x16.mp4
 *   + Saves QA contact sheets for BOTH formats in v2/_preview_frames/
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const V2_DIR = __dirname;
const FONTS_DIR = path.join(os.homedir(), 'Library', 'Fonts');
const AUDIO_PATH = path.join(V2_DIR, 'audio_v2.wav');
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TOTAL_FRAMES = 450;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.wav': 'audio/wav',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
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

function renderOneFormat({ mode, width, height, outName, tileLayout, thumbScale }) {
  return new Promise((resolve, reject) => {
    const previewDir = path.join(V2_DIR, '_preview_frames', mode);
    fs.mkdirSync(previewDir, { recursive: true });
    const outMp4 = path.join(V2_DIR, outName);
    const expectedBytes = width * height * 4;

    console.log(`\n========== RENDERING ${mode.toUpperCase()} (${width}x${height} @ 30fps) ==========`);

    const ffmpeg = spawn('ffmpeg', [
      '-y',
      '-f', 'rawvideo',
      '-pix_fmt', 'rgba',
      '-s', `${width}x${height}`,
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
      outMp4,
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

        if (req.method === 'POST' && urlPath.startsWith(`/frame/${mode}/`)) {
          const buf = await readBody(req);
          if (buf.length !== expectedBytes) {
            throw new Error(`Size mismatch: ${buf.length} != ${expectedBytes}`);
          }
          await writeFrame(buf);
          frames++;
          if (frames % 45 === 0 || frames === TOTAL_FRAMES) {
            const el = ((Date.now() - t0) / 1000).toFixed(1);
            console.log(`  [${mode}] ${frames}/${TOTAL_FRAMES} (${Math.round((frames / TOTAL_FRAMES) * 100)}%) — ${el}s`);
          }
          res.writeHead(200); res.end('ok');
          return;
        }

        if (req.method === 'POST' && urlPath.startsWith(`/preview/${mode}/`)) {
          const name = path.basename(urlPath);
          const buf = await readBody(req);
          fs.writeFileSync(path.join(previewDir, `frame_${name}.png`), buf);
          res.writeHead(200); res.end('ok');
          return;
        }

        if (req.method === 'POST' && urlPath === `/done/${mode}`) {
          res.writeHead(200); res.end('bye');
          ffmpeg.stdin.end();
          if (chromeProc) chromeProc.kill('SIGTERM');
          server.close();
          return;
        }

        if (req.method === 'POST' && urlPath === '/error') {
          const msg = (await readBody(req)).toString();
          res.writeHead(200); res.end('err');
          ffmpeg.kill('SIGTERM');
          if (chromeProc) chromeProc.kill('SIGTERM');
          server.close();
          reject(new Error(msg));
          return;
        }

        // Static files inside v2/ and v2/assets/
        const cleanRel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
        const resolved = path.resolve(V2_DIR, cleanRel);
        if (resolved.startsWith(V2_DIR) && fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
          res.writeHead(200, { 'Content-Type': MIME[path.extname(resolved).toLowerCase()] || 'application/octet-stream' });
          fs.createReadStream(resolved).pipe(res);
        } else {
          res.writeHead(404); res.end('not found');
        }
      } catch (err) {
        res.writeHead(500); res.end(String(err));
        reject(err);
      }
    });

    ffmpeg.on('close', (code) => {
      if (code !== 0) return reject(new Error(`FFmpeg failed (${code}): ${ffErr}`));
      const mb = (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2);
      console.log(`  SUCCESS [${mode}] -> ${outMp4} (${mb} MB)`);

      const sheet = path.join(V2_DIR, '_preview_frames', `contact_sheet_${mode}.png`);
      const cs = spawn('ffmpeg', [
        '-y',
        '-pattern_type', 'glob',
        '-i', path.join(previewDir, 'frame_*.png'),
        '-vf', `scale=${thumbScale},tile=${tileLayout}`,
        sheet,
      ], { stdio: 'ignore' });
      cs.on('close', () => resolve({ outMp4, sheet }));
    });

    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      const url = `http://127.0.0.1:${port}/?render=1&mode=${mode}`;
      chromeProc = spawn(CHROME_BIN, [
        '--headless=new',
        '--disable-gpu-sandbox',
        '--no-sandbox',
        `--window-size=${width},${height}`,
        '--force-device-scale-factor=1',
        '--hide-scrollbars',
        '--mute-audio',
        url,
      ], { stdio: ['ignore', 'ignore', 'ignore'] });
    });
  });
}

(async () => {
  const only = process.argv[2]; // optional: 'landscape' or 'portrait'
  const jobs = [
    {
      mode: 'landscape',
      width: 1920,
      height: 1080,
      outName: 'uim-informatika-v2-youtube-16x9.mp4',
      tileLayout: '4x4',
      thumbScale: '480:270',
    },
    {
      mode: 'portrait',
      width: 1080,
      height: 1920,
      outName: 'uim-informatika-v2-reels-9x16.mp4',
      tileLayout: '8x2',
      thumbScale: '270:480',
    },
  ].filter((j) => !only || j.mode === only);

  for (const job of jobs) {
    await renderOneFormat(job);
  }
  console.log('\nALL V2 RENDERS COMPLETE!');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
