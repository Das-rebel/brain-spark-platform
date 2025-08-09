// generate_markdown.mjs
// Generate markdown index from existing figma.json without re-exporting images

import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUT_DIR = path.join(__dirname, "out");
const IMG_DIR = path.join(OUT_DIR, "images");

// Check if figma.json exists
try {
  await fs.access(path.join(OUT_DIR, "figma.json"));
} catch {
  console.error("❌ figma.json not found. Run the main scraper first.");
  process.exit(1);
}

// Load the figma data
const fileJson = JSON.parse(await fs.readFile(path.join(OUT_DIR, "figma.json"), "utf8"));

// Get existing images
const existingImages = new Set();
try {
  const files = await fs.readdir(IMG_DIR);
  for (const file of files) {
    const match = file.match(/^([^-]+)-([^.]+)\.(png|svg)$/);
    if (match) {
      const [, id, type, format] = match;
      existingImages.add(`${id}-${format}`);
    }
  }
} catch (e) {
  console.warn("⚠️ No images directory found");
}

// Collect nodes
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

// Helper functions
const getLast = (arr, pred) => { for (let i = arr.length - 1; i >= 0; i--) if (pred(arr[i])) return arr[i]; };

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

// Group nodes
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
    png: existingImages.has(`${n.id}-png`) ? `images/${n.id}-${n.type}.png` : null,
    svg: existingImages.has(`${n.id}-svg`) ? `images/${n.id}-${n.type}.svg` : null,
  });
}

// Generate markdown
const md = [];
md.push(`# board export: ${fileJson.name || "figjam"}`);
md.push(`_Generated from existing data | ${nodes.length} nodes found_`);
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
console.log(`✅ Markdown generated! nodes: ${nodes.length}, images: ${existingImages.size}`);
