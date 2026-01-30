#!/usr/bin/env node
/**
 * Design System 2026 - Auto-update all screens
 * Automatically updates all screens with new design tokens
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const screensDir = path.join(__dirname, 'src/screens');

// Design System Tokens
const replacements = [
  // Colors - Replace old blue with new primary
  { old: /#0052CC/g, new: 'colors.primary' },
  { old: /#143a6b/g, new: 'colors.primary' },
  { old: /#2665b8/g, new: 'colors.primary' },
  { old: /#2980b9/g, new: 'colors.primary' },
  { old: /#3498db/g, new: 'colors.primary' },
  
  // Green - Replace with success
  { old: /#27ae60/g, new: 'colors.success' },
  { old: /#16a34a/g, new: 'colors.success' },
  { old: /#1abc9c/g, new: 'colors.success' },
  { old: /#16a085/g, new: 'colors.success' },
  
  // Red - Replace with error
  { old: /#e74c3c/g, new: 'colors.error' },
  { old: /#c33/g, new: 'colors.error' },
  { old: /#c0392b/g, new: 'colors.error' },
  
  // Orange - Replace with warning
  { old: /#f39c12/g, new: 'colors.warning' },
  { old: /#e67e22/g, new: 'colors.warning' },
  { old: /#d97706/g, new: 'colors.warning' },
  
  // Gray/Text colors
  { old: /#333/g, new: 'colors.textMain' },
  { old: /#666/g, new: 'colors.textSecondary' },
  { old: /#999/g, new: 'colors.textTertiary' },
  { old: /#f5f5f5/g, new: 'colors.background' },
  { old: /#ffffff/g, new: 'colors.surface' },
  { old: /white/g, new: 'colors.surface' },
  { old: /#e0e0e0/g, new: 'colors.border' },
  { old: /#eee/g, new: 'colors.border' },
  { old: /#ddd/g, new: 'colors.border' },
  
  // Spacing - Replace pixels with spacing tokens
  { old: /padding:\s*['"]?20px['"]?/g, new: `padding: spacing.md` },
  { old: /padding:\s*['"]?30px['"]?/g, new: `padding: spacing.lg` },
  { old: /padding:\s*['"]?16px['"]?/g, new: `padding: spacing.sm` },
  { old: /padding:\s*['"]?24px['"]?/g, new: `padding: spacing.md` },
  { old: /margin:\s*['"]?20px['"]?/g, new: `margin: spacing.md` },
  { old: /marginBottom:\s*['"]?20px['"]?/g, new: `marginBottom: spacing.md` },
  { old: /marginTop:\s*['"]?20px['"]?/g, new: `marginTop: spacing.md` },
  
  // Border radius
  { old: /borderRadius:\s*['"]?6px['"]?/g, new: `borderRadius` },
  { old: /borderRadius:\s*['"]?8px['"]?/g, new: `borderRadius` },
  { old: /borderRadius:\s*['"]?10px['"]?/g, new: `borderRadius` },
  { old: /borderRadius:\s*['"]?12px['"]?/g, new: `borderRadius` },
];

const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.jsx'));
console.log(`Found ${files.length} screen files to update`);

// Add import statement if not present
const importStatement = `import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';`;

files.forEach(file => {
  const filePath = path.join(screensDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Add import if needed
  if (!content.includes('import { colors') && !content.includes('designSystem')) {
    const importMatch = content.match(/import.*from.*;/);
    if (importMatch) {
      const lastImport = content.lastIndexOf('import');
      const endOfLine = content.indexOf('\n', lastImport);
      content = content.slice(0, endOfLine + 1) + importStatement + '\n' + content.slice(endOfLine + 1);
    }
  }
  
  // Apply replacements
  replacements.forEach(({ old, new: newVal }) => {
    if (typeof old === 'string') {
      content = content.split(old).join(newVal);
    } else {
      content = content.replace(old, newVal);
    }
  });
  
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`✓ Updated ${file}`);
});

console.log(`\n✅ All ${files.length} screens updated with Design System 2026 tokens!`);
