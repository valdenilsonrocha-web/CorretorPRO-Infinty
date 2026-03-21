#!/usr/bin/env node

/**
 * E2E — Fluxos de Login para os 3 Perfis de Usuário
 *
 * Cenário 1: Corretor (broker)
 *   login → /user-type → "Começar como Corretor" → /dashboard
 *
 * Cenário 2: Proprietário (advertiser_individual)
 *   login → /user-type → "Acessar Suite Enterprise" → /anunciante/tipo
 *   → seleciona "Proprietário" → "Continuar" → /proprietario
 *
 * Cenário 3: Construtora / Incorporadora (builder)
 *   login → /user-type → "Acessar Suite Enterprise" → /anunciante/tipo
 *   → seleciona "Construtora / Incorporadora" → "Continuar" → /anunciante
 */

import { chromium } from 'playwright';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://127.0.0.1:5173';
const API_BASE = process.env.API_URL || 'http://127.0.0.1:5000';
const TEST_TIMEOUT_MS = Number(process.env.UI_E2E_TIMEOUT_MS || 120000);

function log(message) {
  process.stdout.write(`${message}\n`);
}

async function ensureServer(url, label) {
  try {
    const response = await fetch(url, { method: 'GET' });
    if (!response.ok) {
      throw new Error(`${label} retornou status ${response.status}`);
    }
  } catch (error) {
    throw new Error(`${label} indisponível em ${url}. ${error.message}`);
  }
}

async function loginViaGoogle(page) {
  await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Google/i }).click();
  await page.waitForURL('**/user-type**', { timeout: 30000 });
}

async function logout(page) {
  try {
    await page.goto(`${FRONTEND_URL}/dashboard`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /Sair/i }).first().click({ timeout: 8000 });
    await page.waitForURL('**/login', { timeout: 10000 });
    log('  ✓ Logout OK');
  } catch {
    // o contexto será descartado de qualquer forma
  }
}

async function runScenarioCorretor(browser) {
  log('\n▶ [CENÁRIO 1] Corretor (broker)');
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(TEST_TIMEOUT_MS);

  try {
    await loginViaGoogle(page);
    log('  ✓ Login Google → /user-type');

    await page.getByRole('button', { name: /Começar como Corretor/i }).first().click();
    await page.waitForURL('**/dashboard', { timeout: 30000 });
    log('  ✓ Seleção "Corretor" → /dashboard');

    await logout(page);
  } finally {
    await context.close();
  }
}

async function runScenarioProprietario(browser) {
  log('\n▶ [CENÁRIO 2] Proprietário (advertiser_individual)');
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(TEST_TIMEOUT_MS);

  // mock PUT /api/user/profile para não depender de token real nesta rota
  await page.route('**/api/user/profile', async (route) => {
    if (route.request().method() === 'PUT') {
      const body = JSON.parse(route.request().postData() || '{}');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ profile: { tipoAnunciante: body.tipoAnunciante } })
      });
      return;
    }
    await route.continue();
  });

  try {
    await loginViaGoogle(page);
    log('  ✓ Login Google → /user-type');

    await page.getByRole('button', { name: /Acessar Suite Enterprise/i }).first().click();
    await page.waitForURL('**/anunciante/tipo**', { timeout: 30000 });
    log('  ✓ Seleção "Suite Enterprise" → /anunciante/tipo');

    await page.getByRole('button', { name: /Proprietário/i }).first().click();
    log('  ✓ Opção "Proprietário" selecionada');

    await page.getByRole('button', { name: /Continuar/i }).click();
    await page.waitForURL('**/proprietario', { timeout: 30000 });
    log('  ✓ Confirmar Proprietário → /proprietario');

    await logout(page);
  } finally {
    await context.close();
  }
}

async function runScenarioConstrutora(browser) {
  log('\n▶ [CENÁRIO 3] Construtora / Incorporadora (builder)');
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(TEST_TIMEOUT_MS);

  // mock PUT /api/user/profile para não depender de token real nesta rota
  await page.route('**/api/user/profile', async (route) => {
    if (route.request().method() === 'PUT') {
      const body = JSON.parse(route.request().postData() || '{}');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ profile: { tipoAnunciante: body.tipoAnunciante } })
      });
      return;
    }
    await route.continue();
  });

  try {
    await loginViaGoogle(page);
    log('  ✓ Login Google → /user-type');

    await page.getByRole('button', { name: /Acessar Suite Enterprise/i }).first().click();
    await page.waitForURL('**/anunciante/tipo**', { timeout: 30000 });
    log('  ✓ Seleção "Suite Enterprise" → /anunciante/tipo');

    await page.getByRole('button', { name: /Construtora \/ Incorporadora/i }).first().click();
    log('  ✓ Opção "Construtora / Incorporadora" selecionada');

    await page.getByRole('button', { name: /Continuar/i }).click();
    await page.waitForURL('**/anunciante', { timeout: 30000 });
    log('  ✓ Confirmar Construtora → /anunciante');
  } finally {
    await context.close();
  }
}

async function run() {
  const startedAt = Date.now();
  log('════════════════════════════════════════════════════════════════');
  log('UI E2E — FLUXOS DE LOGIN (3 PERFIS)');
  log('════════════════════════════════════════════════════════════════');

  log('▶ Pré-check de serviços');
  await ensureServer(`${API_BASE}/status`, 'Backend');
  await ensureServer(FRONTEND_URL, 'Frontend');
  log('✅ Backend e Frontend disponíveis');

  const browser = await chromium.launch({ headless: true });

  try {
    await runScenarioCorretor(browser);
    await runScenarioProprietario(browser);
    await runScenarioConstrutora(browser);
  } finally {
    await browser.close();
  }

  const durationSeconds = ((Date.now() - startedAt) / 1000).toFixed(1);
  log('\n════════════════════════════════════════════════════════════════');
  log(`RESULTADO: PASS (tempo ${durationSeconds}s)`);
  log('════════════════════════════════════════════════════════════════');
}

run().catch((error) => {
  log('════════════════════════════════════════════════════════════════');
  log(`RESULTADO: FAIL — ${error.message}`);
  log('════════════════════════════════════════════════════════════════');
  process.exit(1);
});
