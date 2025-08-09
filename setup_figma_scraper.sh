#!/bin/bash

# Figma Scraper Setup Script
# This script helps you set up the Figma board scraper with your credentials

echo "🎨 Figma Board Scraper Setup"
echo "=============================="
echo ""

# Check if .env.local already exists
if [ -f ".env.local" ]; then
    echo "⚠️  .env.local already exists. Do you want to overwrite it? (y/N)"
    read -r response
    if [[ ! "$response" =~ ^[Yy]$ ]]; then
        echo "Setup cancelled."
        exit 0
    fi
fi

echo "Please provide your Figma credentials:"
echo ""

# Get Figma Token
echo "1. Figma API Token"
echo "   - Go to Figma → Settings → Account → Personal access tokens"
echo "   - Create a new token and paste it below"
read -p "   Enter your Figma API token: " FIGMA_TOKEN

# Get Figma File Key
echo ""
echo "2. Figma File Key"
echo "   - Open your Figma file/board"
echo "   - Copy the key from the URL: https://www.figma.com/file/YOUR_FILE_KEY/..."
read -p "   Enter your Figma file key: " FIGMA_FILE_KEY

# Get Export Scale
echo ""
echo "3. Export Scale (optional)"
echo "   - 1 = original size (faster)"
echo "   - 2 = 2x scale (default, high quality)"
echo "   - 3 = 3x scale (highest quality, slower)"
read -p "   Enter export scale (default: 2): " EXPORT_SCALE

# Set default scale if empty
if [ -z "$EXPORT_SCALE" ]; then
    EXPORT_SCALE=2
fi

# Create .env.local file
echo "FIGMA_TOKEN=$FIGMA_TOKEN" > .env.local
echo "FIGMA_FILE_KEY=$FIGMA_FILE_KEY" >> .env.local
echo "EXPORT_SCALE=$EXPORT_SCALE" >> .env.local

echo ""
echo "✅ Configuration saved to .env.local"
echo ""
echo "To run the scraper:"
echo "   node figma_board_scrape.mjs"
echo ""
echo "The script will create an 'out/' directory with:"
echo "   - figma.json (raw API response)"
echo "   - board.md (markdown index)"
echo "   - images/ (exported images)"
echo ""
echo "Happy scraping! 🎉"
