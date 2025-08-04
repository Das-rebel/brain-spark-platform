#!/usr/bin/env node

/**
 * Design Token Generator for Brain Spark Platform
 * Converts shared design tokens to platform-specific formats
 */

const fs = require('fs');
const path = require('path');

// Load shared design tokens
const tokensPath = path.join(__dirname, '../../shared/design-system/brain-spark-tokens.json');
const tokens = JSON.parse(fs.readFileSync(tokensPath, 'utf8'));

console.log('🎨 Generating design tokens for all platforms...');

// Generate Android Kotlin tokens
function generateAndroidTokens() {
  const androidDir = path.join(__dirname, '../../platforms/android/app/src/main/java/com/brainspark/app/design');
  
  if (!fs.existsSync(androidDir)) {
    fs.mkdirSync(androidDir, { recursive: true });
  }

  let kotlinCode = `package com.brainspark.app.design

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.shape.RoundedCornerShape

/**
 * Brain Spark Design System - Generated from shared design tokens
 * Japanese stationery-inspired design tokens
 */
object BrainSparkTokens {
    
    // Colors
    object Colors {
`;

  // Generate colors
  const colors = tokens.colors;
  Object.entries(colors).forEach(([category, colorSet]) => {
    if (typeof colorSet === 'object' && colorSet !== null) {
      kotlinCode += `        object ${capitalize(category)} {\n`;
      Object.entries(colorSet).forEach(([key, value]) => {
        if (typeof value === 'string' && value.startsWith('#')) {
          kotlinCode += `            val ${capitalize(key)} = Color(0xFF${value.slice(1)})\n`;
        }
      });
      kotlinCode += `        }\n\n`;
    } else if (typeof colorSet === 'string' && colorSet.startsWith('#')) {
      kotlinCode += `        val ${capitalize(category)} = Color(0xFF${colorSet.slice(1)})\n`;
    }
  });

  kotlinCode += `    }
    
    // Typography
    object Typography {
        object FontSize {`;

  // Generate typography
  Object.entries(tokens.typography.fontSize).forEach(([key, value]) => {
    const spValue = parseInt(value.replace('px', ''));
    kotlinCode += `
            val ${capitalize(key)} = ${spValue}.sp`;
  });

  kotlinCode += `
        }
    }
    
    // Spacing
    object Spacing {`;

  // Generate spacing
  Object.entries(tokens.spacing).forEach(([key, value]) => {
    const dpValue = parseInt(value.replace('px', ''));
    kotlinCode += `
        val ${capitalize(key)} = ${dpValue}.dp`;
  });

  kotlinCode += `
    }
    
    // Border Radius
    object BorderRadius {`;

  // Generate border radius
  Object.entries(tokens.borderRadius).forEach(([key, value]) => {
    if (value === '9999px') {
      kotlinCode += `
        val ${capitalize(key)} = RoundedCornerShape(50)`;
    } else {
      const dpValue = parseInt(value.replace('px', ''));
      kotlinCode += `
        val ${capitalize(key)} = RoundedCornerShape(${dpValue}.dp)`;
    }
  });

  kotlinCode += `
    }
}

fun capitalize(str: String): String = str.replaceFirstChar { it.uppercase() }
`;

  fs.writeFileSync(path.join(androidDir, 'BrainSparkTokens.kt'), kotlinCode);
  console.log('✅ Generated Android design tokens');
}

// Generate Web CSS tokens
function generateWebTokens() {
  const webStylesDir = path.join(__dirname, '../../platforms/web/src/styles');
  
  if (!fs.existsSync(webStylesDir)) {
    fs.mkdirSync(webStylesDir, { recursive: true });
  }

  let cssCode = `/* Brain Spark Design System - Generated from shared design tokens */
/* Japanese stationery-inspired design tokens */

:root {
  /* Colors */`;

  // Generate CSS custom properties for colors
  Object.entries(tokens.colors).forEach(([category, colorSet]) => {
    if (typeof colorSet === 'object' && colorSet !== null) {
      Object.entries(colorSet).forEach(([key, value]) => {
        if (typeof value === 'string' && value.startsWith('#')) {
          cssCode += `\n  --color-${category}-${key}: ${value};`;
        }
      });
    } else if (typeof colorSet === 'string' && colorSet.startsWith('#')) {
      cssCode += `\n  --color-${category}: ${colorSet};`;
    }
  });

  // Generate gradients
  cssCode += `\n\n  /* Gradients */`;
  Object.entries(tokens.gradients).forEach(([key, value]) => {
    cssCode += `\n  --gradient-${kebabCase(key)}: ${value};`;
  });

  // Generate typography
  cssCode += `\n\n  /* Typography */`;
  Object.entries(tokens.typography.fontSize).forEach(([key, value]) => {
    cssCode += `\n  --font-size-${key}: ${value};`;
  });

  // Generate spacing
  cssCode += `\n\n  /* Spacing */`;
  Object.entries(tokens.spacing).forEach(([key, value]) => {
    cssCode += `\n  --spacing-${key}: ${value};`;
  });

  // Generate border radius
  cssCode += `\n\n  /* Border Radius */`;
  Object.entries(tokens.borderRadius).forEach(([key, value]) => {
    cssCode += `\n  --border-radius-${key}: ${value};`;
  });

  // Generate box shadows
  cssCode += `\n\n  /* Box Shadows */`;
  Object.entries(tokens.boxShadow).forEach(([key, value]) => {
    cssCode += `\n  --shadow-${key}: ${value};`;
  });

  cssCode += `\n}

/* Utility Classes */
.brain-spark-gradient {
  background: var(--gradient-brain-spark-gradient);
}

.brain-spark-pink-gradient {
  background: var(--gradient-brain-spark-pink-gradient);
}

.brain-spark-card-hover {
  transition: all 250ms ease-out;
}

.brain-spark-card-hover:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-floating);
}

.brain-spark-hover {
  transition: all 150ms ease-out;
}

.brain-spark-hover:hover {
  transform: scale(1.02);
  opacity: 0.95;
}

/* Japanese Stationery Aesthetics */
.washi-paper {
  background: var(--gradient-washi-gradient);
  box-shadow: var(--shadow-paper);
}

.ink-text {
  color: var(--color-japanese-ink);
}

.sakura-accent {
  color: var(--color-japanese-sakura);
}

.gold-accent {
  color: var(--color-japanese-gold);
}
`;

  fs.writeFileSync(path.join(webStylesDir, 'brain-spark-tokens.css'), cssCode);
  console.log('✅ Generated Web CSS design tokens');
}

// Generate iOS Swift tokens (placeholder for future)
function generateiOSTokens() {
  const iosDir = path.join(__dirname, '../../platforms/ios/BrainSpark/Theme');
  
  if (!fs.existsSync(iosDir)) {
    fs.mkdirSync(iosDir, { recursive: true });
  }

  let swiftCode = `import SwiftUI

// Brain Spark Design System - Generated from shared design tokens
// Japanese stationery-inspired design tokens

extension Color {
    // Primary Colors
    static let brainSparkPrimary = Color(hex: "${tokens.colors.primary.default}")
    static let brainSparkSecondary = Color(hex: "${tokens.colors.secondary.default}")
    
    // Japanese Colors
    static let sakura = Color(hex: "${tokens.colors.japanese.sakura}")
    static let bamboo = Color(hex: "${tokens.colors.japanese.bamboo}")
    static let gold = Color(hex: "${tokens.colors.japanese.gold}")
    static let washi = Color(hex: "${tokens.colors.japanese.washi}")
    static let ink = Color(hex: "${tokens.colors.japanese.ink}")
}

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3: // RGB (12-bit)
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6: // RGB (24-bit)
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8: // ARGB (32-bit)
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (1, 1, 1, 0)
        }

        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue:  Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

struct BrainSparkTokens {
    // Future iOS-specific design tokens
}
`;

  fs.writeFileSync(path.join(iosDir, 'BrainSparkTokens.swift'), swiftCode);
  console.log('✅ Generated iOS Swift design tokens (placeholder)');
}

// Helper functions
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function kebabCase(str) {
  return str.replace(/([A-Z])/g, '-$1').toLowerCase();
}

// Generate all platform tokens
try {
  generateAndroidTokens();
  generateWebTokens();
  generateiOSTokens();
  console.log('🎉 All design tokens generated successfully!');
} catch (error) {
  console.error('❌ Error generating design tokens:', error);
  process.exit(1);
}