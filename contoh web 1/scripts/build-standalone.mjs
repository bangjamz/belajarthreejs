import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const htmlSrc = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const cssSrc = fs.readFileSync(path.join(rootDir, 'src/style.css'), 'utf8');

// Bundle JS (including Three.js) into a single classic IIFE script so it runs cleanly over file://
const result = await esbuild.build({
  entryPoints: [path.join(rootDir, 'src/main.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  write: false,
  plugins: [
    {
      name: 'ignore-css',
      setup(build) {
        build.onLoad({ filter: /\.css$/ }, () => ({ contents: '', loader: 'js' }));
      },
    },
  ],
});

const jsBundle = result.outputFiles[0].text.replace(/<\/script>/gi, '<\\/script>');

let standaloneHtml = htmlSrc
  .replace('</head>', () => `  <style>\n${cssSrc}\n  </style>\n  </head>`)
  .replace(
    '<script type="module" src="/src/main.js"></script>',
    () => `<script>\n${jsBundle}\n</script>`
  );

const outPath = path.join(rootDir, 'jamz-3d-standalone.html');
fs.writeFileSync(outPath, standaloneHtml, 'utf8');

const sizeKb = (Buffer.byteLength(standaloneHtml, 'utf8') / 1024).toFixed(1);
console.log(`Built ${outPath} (${sizeKb} KB)`);
