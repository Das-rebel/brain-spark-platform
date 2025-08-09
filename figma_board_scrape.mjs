// figma_board_scrape.mjs
// single-file figjam/figma scraper: exports json, images (png + svg for vectors), and a markdown index
// usage:
//   1) create .env.local with FIGMA_TOKEN, FIGMA_FILE_KEY, optional EXPORT_SCALE
//   2) node figma_board_scrape.mjs

import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- tiny .env loader ---
async function loadEnv() {
  const candidates = [".env.local", ".env"];
  for (const name of candidates) {
    try {
      const raw = await fs.readFile(path.join(__dirname, name), "utf8");
      for (const line of raw.split("\n")) {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
        if (!m) continue;
        const k = m[1];
        let v = m[2];
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
        if (!(k in process.env)) process.env[k] = v;
      }
      break;
    } catch {}
  }
}
await loadEnv();

// --- config ---
const TOKEN = process.env.FIGMA_TOKEN;
const FILE_KEY = process.env.FIGMA_FILE_KEY;
const SCALE = parseFloat(process.env.EXPORT_SCALE || "2");
if (!TOKEN || !FILE_KEY) {
  console.error("❌ missing FIGMA_TOKEN or FIGMA_FILE_KEY");
  process.exit(1);
}

const OUT_DIR = path.join(__dirname, "out");
const IMG_DIR = path.join(OUT_DIR, "images");
await fs.mkdir(OUT_DIR, { recursive: true });
await fs.mkdir(IMG_DIR, { recursive: true });

const H = { "x-figma-token": TOKEN };

// --- helpers ---
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chunk = (arr, n) => arr.reduce((a, _, i) => (i % n ? a : [...a, arr.slice(i, i + n)]), []);
const safeId = (s) => s.replace(/[:/\\]/g, "-");
const getLast = (arr, pred) => { for (let i = arr.length - 1; i >= 0; i--) if (pred(arr[i])) return arr[i]; };
async function getJson(url) { const r = await fetch(url, { headers: H }); if (!r.ok) throw new Error(`${r.status} ${r.statusText}`); return r.json(); }
async function getBin(url) { const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} ${r.statusText}`); return Buffer.from(await r.arrayBuffer()); }

// --- 1) pull file/board json ---
const fileUrl = `https://api.figma.com/v1/files/${FILE_KEY}`;
const fileJson = await getJson(fileUrl);
await fs.writeFile(path.join(OUT_DIR, "figma.json"), JSON.stringify(fileJson, null, 2));

// --- 2) collect nodes ---
const exportableTypes = new Set([
  "FRAME","GROUP","COMPONENT","INSTANCE","RECTANGLE","ELLIPSE","POLYGON","STAR","VECTOR","BOOLEAN_OPERATION",
  "TEXT","STICKY","SHAPE_WITH_TEXT","SECTION"
]);
const vectorTypes = new Set(["VECTOR","BOOLEAN_OPERATION"]);
const textTypes = new Set(["TEXT","STICKY","SHAPE_WITH_TEXT"]);
const nodes = [];

function walk(node, parents = []) {
  const meta = { id: node.id, name: node.name || "", type: node.type, visible: node.visible !== false, parents, node };
  if (exportableTypes.has(node.type) && meta.visible) nodes.push(meta);
  if (Array.isArray(node.children)) for (const child of node.children) walk(child, [...parents, { id: node.id, name: node.name || "", type: node.type }]);
}
for (const page of fileJson.document?.children || []) walk(page);

// --- 3) export images ---
async function exportBatch(batch, format) {
  const ids = batch.map((n) => encodeURIComponent(n.id)).join(",");
  const scaleParam = format === "png" ? `&scale=${SCALE}` : "";
  const url = `https://api.figma.com/v1/images/${FILE_KEY}?ids=${ids}&format=${format}${scaleParam}`;
  const map = await getJson(url);
  const out = [];
  for (const n of batch) {
    const imgUrl = map.images?.[n.id];
    if (!imgUrl) continue;
    try {
      const bin = await getBin(imgUrl);
      const ext = format;
      const fname = `${safeId(n.id)}-${n.type}.${ext}`;
      await fs.writeFile(path.join(IMG_DIR, fname), bin);
      out.push({ id: n.id, file: `images/${fname}` });
    } catch (e) { console.warn("⚠️ fail", n.id, e.message); }
  }
  return out;
}

const exported = new Map();
const pngBatch = chunk(nodes.filter((n) => n.visible), 300);
for (let i = 0; i < pngBatch.length; i++) {
  let tries = 0;
  while (true) {
    try {
      const got = await exportBatch(pngBatch[i], "png");
      for (const g of got) exported.set(`${g.id}-png`, g.file);
      break;
    } catch (e) { if (++tries > 3) break; await sleep(800 * tries); }
  }
}

// vector SVGs
const svgBatch = chunk(nodes.filter((n) => n.visible && vectorTypes.has(n.type)), 300);
for (let i = 0; i < svgBatch.length; i++) {
  let tries = 0;
  while (true) {
    try {
      const got = await exportBatch(svgBatch[i], "svg");
      for (const g of got) exported.set(`${g.id}-svg`, g.file);
      break;
    } catch (e) { if (++tries > 3) break; await sleep(800 * tries); }
  }
}

// --- 4) markdown index ---
function titleFor(parents, self) {
  const page = getLast(parents, (p) => p.type === "CANVAS")?.name || "page";
  const section = getLast(parents, (p) => p.type === "SECTION")?.name;
  const frame = self.type === "FRAME" ? self.name : getLast(parents, (p) => p.type === "FRAME")?.name;
  return { page, section, frame };
}
function extractText(n) {
  const raw = n.node?.characters ?? n.node?.text?.characters ?? "";
  return String(raw || "").trim();
}

const groups = new Map();
for (const n of nodes) {
  const { page, section, frame } = titleFor(n.parents, n);
  const key = `${page}||${section || ""}||${frame || ""}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push({
    id: n.id,
    type: n.type,
    name: n.name,
    text: textTypes.has(n.type) ? extractText(n) : "",
    png: exported.get(`${n.id}-png`) || null,
    svg: exported.get(`${n.id}-svg`) || null,
  });
}

const md = [];
md.push(`# board export: ${fileJson.name || "figjam"}`);
md.push(`_file key: ${FILE_KEY} | scale: ${SCALE}x | svg for vectors_`);
md.push("");

for (const [key, items] of groups) {
  const [page, section, frame] = key.split("||");
  md.push(`## ${page}`);
  if (section) md.push(`### section: ${section}`);
  if (frame) md.push(`#### frame: ${frame}`);
  md.push("");
  for (const it of items) {
    md.push(`- **${it.type.toLowerCase()}** \`${it.name}\` \`(${it.id})\``);
    if (it.text) md.push(`  - text: ${it.text.replace(/\n/g, " ")}`);
    if (it.png) md.push(`  - png: ![](${it.png})`);
    if (it.svg) md.push(`  - svg: [view](${it.svg})`);
  }
  md.push("");
}

await fs.writeFile(path.join(OUT_DIR, "board.md"), md.join("\n"));
console.log(`✅ done. nodes: ${nodes.length}, pngs: ${[...exported.keys()].filter(k=>k.endsWith("-png")).length}, svgs: ${[...exported.keys()].filter(k=>k.endsWith("-svg")).length}`);
