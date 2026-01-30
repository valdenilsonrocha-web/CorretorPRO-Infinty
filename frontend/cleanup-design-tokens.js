#!/usr/bin/env node
/**
 * Design System 2026 - Final cleanup for all screens
 * Removes stray quotes and ensures proper syntax
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const screensDir = path.join(__dirname, 'src/screens');

const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.jsx'));

console.log(`\n🧹 Cleaning up Design System tokens in ${files.length} screen files...\n`);

files.forEach(file => {
  const filePath = path.join(screensDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Fix: color: colors.primary', -> color: colors.primary,
  content = content.replace(/color: colors\.primary',/g, 'color: colors.primary,');
  
  // Fix linear-gradient issues with template literals
  content = content.replace(/background: 'linear-gradient\(([^)]*?)colors\.([^']*?)'/g, 
    "background: `linear-gradient($1\${colors.$2}`");
  
  // Fix any remaining quoted colors
  content = content.replace(/: 'colors\./g, ': colors.');
  content = content.replace(/"colors\./g, 'colors.');
  
  // Fix border patterns like: border: '1px solid colors.primary'
  content = content.replace(/border: ['"]([^'"]*?)colors\.([^'"]*)['"]'/g, 
    "border: `$1\${colors.$2}`");
  
  // Fix background patterns
  content = content.replace(/background: ['"]([^'"]*?)colors\.([^'"]*)['"]'/g,
    "background: `$1\${colors.$2}`");
  
  // Fix color patterns  
  content = content.replace(/color: ['"]([^'"]*?)colors\.([^'"]*)['"]'/g,
    "color: `$1\${colors.$2}`");
  
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`✨ ${file}`);
});

console.log(`\n✅ Cleanup complete!\n`);
