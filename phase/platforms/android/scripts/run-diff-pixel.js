#!/usr/bin/env node
// Pixel comparison using PNG decoding (no ImageMagick required) with figma scaling to device size
import fs from 'fs';
import path from 'path';
import { PNG } from 'pngjs';

const androidDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const projectRoot = path.resolve(androidDir, '..', '..');
const mappingPath = path.resolve(androidDir, 'screenshots', 'mapping.json');
const reportPath = path.resolve(androidDir, 'screenshots', 'parity-report.md');
const scaledDir = path.resolve(androidDir, 'screenshots', 'figma-scaled');
if (!fs.existsSync(scaledDir)) fs.mkdirSync(scaledDir, { recursive: true });

function absFigma(p) {
  if (p.startsWith('out/')) return path.resolve(projectRoot, p);
  return path.resolve(androidDir, p);
}

function absDevice(p) {
  return path.resolve(androidDir, p);
}

function loadPng(file) {
  return new Promise((resolve, reject) => {
    fs.createReadStream(file)
      .pipe(new PNG())
      .on('parsed', function() { resolve(this); })
      .on('error', reject);
  });
}

function savePng(png, file) {
  return new Promise((resolve, reject) => {
    const stream = fs.createWriteStream(file);
    png.pack().pipe(stream);
    stream.on('finish', resolve);
    stream.on('error', reject);
  });
}

function scaleNearest(src, targetW, targetH) {
  const out = new PNG({ width: targetW, height: targetH });
  for (let y = 0; y < targetH; y++) {
    const sy = Math.floor(y * src.height / targetH);
    for (let x = 0; x < targetW; x++) {
      const sx = Math.floor(x * src.width / targetW);
      const sIdx = (src.width * sy + sx) << 2;
      const dIdx = (out.width * y + x) << 2;
      out.data[dIdx] = src.data[sIdx];
      out.data[dIdx+1] = src.data[sIdx+1];
      out.data[dIdx+2] = src.data[sIdx+2];
      out.data[dIdx+3] = src.data[sIdx+3];
    }
  }
  return out;
}

function diffExact(a, b) {
  if (a.width !== b.width || a.height !== b.height) {
    return { total: a.width * a.height, diff: Infinity, reason: 'size_mismatch' };
  }
  let diff = 0;
  const total = a.width * a.height;
  for (let y = 0; y < a.height; y++) {
    for (let x = 0; x < a.width; x++) {
      const idx = (a.width * y + x) << 2;
      const dr = Math.abs(a.data[idx] - b.data[idx]);
      const dg = Math.abs(a.data[idx+1] - b.data[idx+1]);
      const db = Math.abs(a.data[idx+2] - b.data[idx+2]);
      const da = Math.abs(a.data[idx+3] - b.data[idx+3]);
      if (dr + dg + db + da > 10) diff++;
    }
  }
  return { total, diff };
}

(async function main() {
  const mapping = JSON.parse(fs.readFileSync(mappingPath, 'utf8'));
  let lines = [];
  lines.push('# Android vs Figma Parity Report');
  lines.push('');
  for (const s of mapping.screens) {
    const name = s.name;
    const devicePath = absDevice(s.device);
    const figmaPath = absFigma(s.figma);
    if (!fs.existsSync(devicePath)) { lines.push(`- ${name}: MISSING device ${devicePath}`); continue; }
    if (!fs.existsSync(figmaPath)) { lines.push(`- ${name}: MISSING figma ${figmaPath}`); continue; }
    try {
      const [devicePng, figmaPng] = await Promise.all([loadPng(devicePath), loadPng(figmaPath)]);
      let figmaScaled = figmaPng;
      if (figmaPng.width !== devicePng.width || figmaPng.height !== devicePng.height) {
        figmaScaled = scaleNearest(figmaPng, devicePng.width, devicePng.height);
        await savePng(figmaScaled, path.join(scaledDir, `${name}.png`));
      }
      const res = diffExact(devicePng, figmaScaled);
      const pct = res.diff === Infinity ? 'size_mismatch' : ((res.diff / res.total) * 100).toFixed(3) + '%';
      lines.push(`- ${name}: DIFF=${res.diff} (${pct}) device=${path.relative(projectRoot, devicePath)} figma=${path.relative(projectRoot, figmaPath)} scaled=${path.relative(projectRoot, path.join(scaledDir, `${name}.png`))}`);
    } catch (e) {
      lines.push(`- ${name}: ERROR ${e.message}`);
    }
  }
  fs.writeFileSync(reportPath, lines.join('\n') + '\n', 'utf8');
  console.log('Wrote parity report to', reportPath);
})();
