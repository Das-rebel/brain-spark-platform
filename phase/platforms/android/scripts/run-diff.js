#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

function which(cmd) {
  try { cp.execSync(`command -v ${cmd}`, {stdio:'ignore'}); return cmd; } catch { return null; }
}

const MAGICK = which('magick') || which('compare') || null;
if (!MAGICK) {
  console.error('ImageMagick not found (magick/compare). Please install ImageMagick.');
  process.exit(1);
}

const androidDir = path.resolve(__dirname, '..');
const projectRoot = path.resolve(androidDir, '..', '..');
const mappingPath = path.resolve(androidDir, 'screenshots', 'mapping.json');
const diffDir = path.resolve(androidDir, 'screenshots', 'diff');
const reportPath = path.resolve(androidDir, 'screenshots', 'parity-report.md');

if (!fs.existsSync(diffDir)) fs.mkdirSync(diffDir, {recursive:true});

const mapping = JSON.parse(fs.readFileSync(mappingPath, 'utf8'));

function absFigma(p) {
  if (p.startsWith('out/')) return path.resolve(projectRoot, p);
  return path.resolve(androidDir, p);
}

function absDevice(p) {
  return path.resolve(androidDir, p);
}

function identifySize(img) {
  try {
    const out = cp.execSync(`identify -format "%w %h" ${JSON.stringify(img)}`, {encoding:'utf8'}).trim();
    const [w, h] = out.split(/\s+/).map(Number);
    return {w, h, pixels: w*h};
  } catch {
    return {w:0, h:0, pixels:0};
  }
}

let lines = [];
lines.push('# Android vs Figma Parity Report');
lines.push('');

for (const s of mapping.screens) {
  const name = s.name;
  const device = absDevice(s.device);
  const figma = absFigma(s.figma);
  const diffOut = path.join(diffDir, `${name}-diff.png`);

  if (!fs.existsSync(device)) {
    lines.push(`- ${name}: MISSING device screenshot at ${device}`);
    continue;
  }
  if (!fs.existsSync(figma)) {
    lines.push(`- ${name}: MISSING figma frame at ${figma}`);
    continue;
  }

  const size = identifySize(device);
  let ae = 'N/A';
  try {
    const cmd = MAGICK === 'magick'
      ? `magick compare -metric AE ${JSON.stringify(device)} ${JSON.stringify(figma)} ${JSON.stringify(diffOut)} 2>&1 >/dev/null`
      : `compare -metric AE ${JSON.stringify(device)} ${JSON.stringify(figma)} ${JSON.stringify(diffOut)} 2>&1 >/dev/null`;
    ae = cp.execSync(cmd, {encoding:'utf8'}).trim() || '0';
  } catch (e) {
    const msg = String(e.stdout || e.stderr || e.message || '').trim();
    const m = msg.match(/\d+/);
    if (m) ae = m[0]; else ae = '0';
  }
  let pct = 'N/A';
  if (size.pixels > 0 && !isNaN(Number(ae))) {
    pct = ((Number(ae) / size.pixels) * 100).toFixed(3) + '%';
  }
  lines.push(`- ${name}: AE=${ae} (${pct})  device=${path.relative(projectRoot, device)}  figma=${path.relative(projectRoot, figma)}  diff=${path.relative(projectRoot, diffOut)}`);
}

fs.writeFileSync(reportPath, lines.join('\n') + '\n', 'utf8');
console.log('Wrote parity report to', reportPath);
