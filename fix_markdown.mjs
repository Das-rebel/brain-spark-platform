// fix_markdown.mjs
// Fix the markdown file to properly link existing images

import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUT_DIR = path.join(__dirname, "out");
const IMG_DIR = path.join(OUT_DIR, "images");

// Get existing images with their node IDs
const existingImages = new Map();
try {
  const files = await fs.readdir(IMG_DIR);
  for (const file of files) {
    // Parse filename like "2-1000-TEXT.png"
    const match = file.match(/^([^-]+)-([^-]+)-([^.]+)\.(png|svg)$/);
    if (match) {
      const [, pageId, nodeId, type, format] = match;
      const fullId = `${pageId}:${nodeId}`;
      if (!existingImages.has(fullId)) {
        existingImages.set(fullId, {});
      }
      existingImages.get(fullId)[format] = `images/${file}`;
    }
  }
} catch (e) {
  console.warn("⚠️ No images directory found");
}

console.log(`Found ${existingImages.size} nodes with images`);

// Read the existing markdown file
const markdownPath = path.join(OUT_DIR, "board.md");
const content = await fs.readFile(markdownPath, "utf8");

// Split into lines and process
const lines = content.split('\n');
const newLines = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  newLines.push(line);
  
  // Look for lines with node IDs like `(2:1000)`
  const idMatch = line.match(/`\(([^)]+)\)`$/);
  if (idMatch) {
    const nodeId = idMatch[1];
    
    // Check if we have images for this node
    const images = existingImages.get(nodeId);
    if (images) {
      if (images.png) {
        newLines.push(`  - png: ![](${images.png})`);
      }
      if (images.svg) {
        newLines.push(`  - svg: [view](${images.svg})`);
      }
    }
  }
}

// Write the fixed markdown file
await fs.writeFile(path.join(OUT_DIR, "board_fixed.md"), newLines.join('\n'));
console.log(`✅ Fixed markdown saved as board_fixed.md`);
console.log(`Linked ${existingImages.size} nodes with images`);
