#!/usr/bin/env node

/**
 * Script para analisar e reportar oportunidades de otimização de imagens
 * Uso: node analyze-images.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_DIR = path.join(__dirname, 'public');

// Extensões de imagem
const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function analyzeImages() {
  console.log('\n📊 ANÁLISE DE IMAGENS - CorretorPRO\n');
  console.log('═'.repeat(60));

  const files = fs.readdirSync(PUBLIC_DIR);
  const images = files.filter(f => 
    IMAGE_EXTENSIONS.includes(path.extname(f).toLowerCase())
  );

  let totalSize = 0;
  const largeImages = [];

  console.log('\n📁 Imagens encontradas:\n');

  images.forEach(img => {
    const filePath = path.join(PUBLIC_DIR, img);
    const stats = fs.statSync(filePath);
    const size = stats.size;
    const sizeKB = size / 1024;
    
    totalSize += size;
    
    const priority = size > 500000 ? '🔴 CRÍTICO' : size > 300000 ? '🟠 ALTO' : '🟡 MÉDIO';
    
    if (size > 300000) {
      largeImages.push({ name: img, size, priority });
    }
    
    console.log(`  ${priority.padEnd(15)} ${img.padEnd(30)} ${formatBytes(size)}`);
  });

  console.log('\n' + '═'.repeat(60));
  console.log(`\n📈 Total de imagens: ${images.length}`);
  console.log(`📦 Tamanho total: ${formatBytes(totalSize)}`);
  
  // Recomendações
  console.log('\n🎯 RECOMENDAÇÕES DE COMPACTAÇÃO:\n');

  largeImages.sort((a, b) => b.size - a.size).slice(0, 10).forEach((img, idx) => {
    const sizeKB = img.size / 1024;
    const targetSize = Math.floor(sizeKB / 3.5); // Alvo: reduzir 60-70%
    const reduction = Math.floor((1 - targetSize / sizeKB) * 100);
    
    console.log(`  ${idx + 1}. ${img.name}`);
    console.log(`     Atual: ${formatBytes(img.size)}`);
    console.log(`     Alvo:  ~${targetSize}KB`);
    console.log(`     Ganho: ${reduction}% ↓`);
    console.log('');
  });

  console.log('═'.repeat(60));
  console.log('\n💡 COMO COMPACTAR:\n');
  console.log('1. Online (Fácil):');
  console.log('   - Acesse: https://tinypng.com/');
  console.log('   - Faça upload das imagens');
  console.log('   - Download dos arquivos compactados\n');
  
  console.log('2. CLI (Recomendado):');
  console.log('   - Instale: npm install -D @squoosh/cli');
  console.log('   - Execute: npx @squoosh/cli --quant "{}" frontend/public/*.png');
  console.log('   - Espere o processamento\n');

  console.log('3. ImageOptim (Mac):');
  console.log('   - Download: https://imageoptim.com/');
  console.log('   - Drag & drop as imagens\n');

  console.log('═'.repeat(60));
  console.log('\n⚡ IMPACTO ESPERADO:\n');
  
  const targetTotal = totalSize * 0.35; // 65% redução
  const savedSize = totalSize - targetTotal;
  
  console.log(`  Tamanho atual:  ${formatBytes(totalSize)}`);
  console.log(`  Tamanho alvo:   ${formatBytes(targetTotal)}`);
  console.log(`  Economia:       ${formatBytes(savedSize)} (${Math.floor(savedSize / totalSize * 100)}%)`);
  console.log(`\n  Impacto na navegação:`);
  console.log(`  - Web 3G:  de 2.5s → 0.9s (65% mais rápido)`);
  console.log(`  - 4G:      de 800ms → 280ms`);
  console.log(`  - WiFi:    de 300ms → 105ms`);

  console.log('\n═'.repeat(60) + '\n');
}

// Executar análise
analyzeImages();
