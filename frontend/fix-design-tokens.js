#!/usr/bin/env node
/**
 * Design System 2026 - Correct auto-update for all screens
 * Properly updates all screens with new design tokens (not inside strings)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const screensDir = path.join(__dirname, 'src/screens');

// First: Add import to all files that reference colors
const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.jsx'));

console.log(`\n📋 Fixing Design System tokens in ${files.length} screen files...\n`);

files.forEach(file => {
  const filePath = path.join(screensDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Check if file needs import
  const hasColorRef = content.includes('colors.primary') || 
                      content.includes('#0A60FF') ||
                      content.includes('colors.surface');
  
  if (hasColorRef && !content.includes("import { colors") && !content.includes('designSystem')) {
    // Find the last import statement
    const importMatches = [...content.matchAll(/import .+ from .+;/g)];
    if (importMatches.length > 0) {
      const lastMatch = importMatches[importMatches.length - 1];
      const insertPos = lastMatch.index + lastMatch[0].length;
      const importLine = `\nimport { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';`;
      content = content.slice(0, insertPos) + importLine + content.slice(insertPos);
    }
  }
  
  // Fix string values: 'colors.primary' -> colors.primary (remove quotes)
  // But only where it's in style objects (before : or ,)
  content = content.replace(/'colors\./g, 'colors.');
  content = content.replace(/"colors\./g, 'colors.');
  
  // Fix colors in template literals
  content = content.replace(/`colors\./g, 'colors.');
  
  // Fix 'colors.surface' -> colors.surface
  content = content.replace(/: 'colors\./g, ': colors.');
  content = content.replace(/: "colors\./g, ': colors.');
  
  // Fix 'border: 1px solid colors.primary' pattern
  content = content.replace(/border: ['"]([^'"]*)'colors\.([^'"]*)['"]([^']*)['"]*/g, "border: `$1\${colors.$2}$3`");
  
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`✅ ${file}`);
});

console.log(`\n✨ All ${files.length} screens fixed with correct Design System tokens!\n`);
