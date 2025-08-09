# Figma Board Scraper

A single-file Node.js script that scrapes Figma/Figjam boards, exports images (PNG + SVG), and generates a readable markdown index.

## Features

- ✅ Exports all exportable nodes as PNG images
- ✅ Exports vector elements as SVG files
- ✅ Generates a structured markdown index
- ✅ Handles rate limiting with retries
- ✅ Supports both Figma files and Figjam boards
- ✅ Dependency-free (uses Node.js built-in modules)

## Setup

### 1. Prerequisites

- Node.js ≥ 18 (uses built-in `fetch`)
- Figma API token
- Figma file key

### 2. Configuration

Create a `.env.local` file in the project root with:

```ini
FIGMA_TOKEN=your_figma_api_token_here
FIGMA_FILE_KEY=your_figma_file_key_here
EXPORT_SCALE=2
```

**How to get these values:**

1. **FIGMA_TOKEN**: 
   - Go to Figma → Settings → Account → Personal access tokens
   - Create a new token with appropriate permissions

2. **FIGMA_FILE_KEY**: 
   - Open your Figma file/board
   - The file key is in the URL: `https://www.figma.com/file/YOUR_FILE_KEY/...`
   - Copy the key from the URL

3. **EXPORT_SCALE** (optional):
   - Default: `2` (2x scale for high quality)
   - Use `1` for original size, `3` for higher quality

### 3. Run the Script

```bash
node figma_board_scrape.mjs
```

## Output

The script creates an `out/` directory with:

- `figma.json` - Raw Figma API response
- `board.md` - Structured markdown index
- `images/` - Directory containing all exported images
  - PNG files for all exportable elements
  - SVG files for vector elements

## Example Output Structure

```
out/
├── figma.json
├── board.md
└── images/
    ├── node-id-frame.png
    ├── node-id-vector.svg
    ├── node-id-text.png
    └── ...
```

## Markdown Index Format

The generated `board.md` file organizes content by:
- **Pages** (top level)
- **Sections** (if present)
- **Frames** (if present)
- **Individual elements** with:
  - Element type and name
  - Node ID for reference
  - Extracted text content (for text elements)
  - Links to exported images

## Supported Element Types

The scraper exports these Figma element types:
- `FRAME` - Container frames
- `GROUP` - Grouped elements
- `COMPONENT` - Reusable components
- `INSTANCE` - Component instances
- `RECTANGLE` - Rectangle shapes
- `ELLIPSE` - Circle/oval shapes
- `POLYGON` - Polygon shapes
- `STAR` - Star shapes
- `VECTOR` - Vector graphics (exported as SVG)
- `BOOLEAN_OPERATION` - Vector operations (exported as SVG)
- `TEXT` - Text elements
- `STICKY` - Sticky notes
- `SHAPE_WITH_TEXT` - Shapes containing text
- `SECTION` - Section containers

## Error Handling

- **Rate Limiting**: Automatically retries failed requests with exponential backoff
- **Missing Elements**: Warns about elements that couldn't be exported
- **Network Issues**: Graceful handling of network errors

## Troubleshooting

### Common Issues

1. **"missing FIGMA_TOKEN or FIGMA_FILE_KEY"**
   - Ensure `.env.local` file exists and contains the required variables
   - Check that the file is in the same directory as the script

2. **"401 Unauthorized"**
   - Verify your Figma API token is valid
   - Ensure the token has appropriate permissions

3. **"404 Not Found"**
   - Check that the file key is correct
   - Ensure you have access to the Figma file

4. **Rate limiting errors**
   - The script automatically handles rate limiting
   - If you see many retries, consider reducing the batch size or adding delays

### Performance Tips

- For large files, the script processes elements in batches of 300
- Vector elements are exported as both PNG and SVG
- Consider using `EXPORT_SCALE=1` for faster processing if high quality isn't needed

## License

This script is provided as-is for educational and development purposes.
