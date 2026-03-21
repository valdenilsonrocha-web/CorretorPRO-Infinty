#!/usr/bin/env node

import { chromium } from 'playwright';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const API_BASE = process.env.API_URL || 'http://localhost:5000';
const TEST_TIMEOUT_MS = Number(process.env.UI_E2E_TIMEOUT_MS || 120000);

const state = {
  campaignName: `UI E2E Campanha ${Date.now()}`
};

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

async function loginMasterBuilder() {
  const loginRes = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@corretorpro.com',
      password: 'Master@2026'
    })
  });

  if (!loginRes.ok) {
    const body = await loginRes.text();
    throw new Error(`Falha no login (${loginRes.status}): ${body}`);
  }

  const loginData = await loginRes.json();
  const token = loginData?.accessToken;
  const user = loginData?.user;

  if (!token || !user) {
    throw new Error('Resposta de login sem token ou user');
  }

  return {
    token,
    user,
    plan: String(user.plan || 'enterprise').toLowerCase(),
    userType: 'advertiser_individual'
  };
}

async function run() {
  const startedAt = Date.now();
  log('════════════════════════════════════════════════════════════════');
  log('UI E2E CAMPANHAS — CREATE / EDIT / DELETE');
  log('════════════════════════════════════════════════════════════════');

  log('▶ Pré-check de serviços');
  await ensureServer(`${API_BASE}/status`, 'Backend');
  await ensureServer(FRONTEND_URL, 'Frontend');
  log('✅ Backend e Frontend disponíveis');

  log('▶ Autenticando com usuário master (builder)');
  const auth = await loginMasterBuilder();
  log(`✅ Usuário autenticado: ${auth.user.email}`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(TEST_TIMEOUT_MS);
  const pageErrors = [];
  const consoleErrors = [];

  page.on('pageerror', (err) => {
    const details = err?.stack || err?.message || String(err);
    pageErrors.push(String(details));
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('dialog', async (dialog) => {
    await dialog.accept();
  });

  await page.addInitScript((seed) => {
    localStorage.setItem('token', seed.token);
    localStorage.setItem('user', JSON.stringify(seed.user));
    localStorage.setItem('plan', seed.plan);
    localStorage.setItem('userType', seed.userType);
  }, auth);

  try {
    log('▶ Abrindo tela de campanhas');
    await page.goto(`${FRONTEND_URL}/campanhas/novo`, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});

    const headingLocator = page.getByRole('heading', { name: /campanha/i });
    const formLocator = page.locator('form');
    const createButtonLocator = page.getByRole('button', { name: /salvar campanha/i });

    const ready = await Promise.race([
      headingLocator.first().waitFor({ state: 'visible', timeout: 20000 }).then(() => true),
      formLocator.first().waitFor({ state: 'visible', timeout: 20000 }).then(() => true),
      createButtonLocator.first().waitFor({ state: 'visible', timeout: 20000 }).then(() => true)
    ]).catch(() => false);

    if (!ready) {
      const currentUrl = page.url();
      const bodyText = await page.locator('body').innerText().catch(() => 'sem conteudo do body');
      const pageErrorText = pageErrors.length > 0 ? pageErrors.join(' | ').slice(0, 400) : 'nenhum';
      const consoleErrorText = consoleErrors.length > 0 ? consoleErrors.join(' | ').slice(0, 400) : 'nenhum';
      throw new Error(`Tela de campanhas nao carregou. URL atual: ${currentUrl}. Trecho: ${bodyText.slice(0, 600)}. pageerror: ${pageErrorText}. console: ${consoleErrorText}`);
    }
    log('✅ Tela de campanhas carregada');

    log('▶ Criando campanha via formulário');
    await page.locator('input[placeholder="Ex: Lancamento Primavera"]').fill(state.campaignName);
    await page.locator('input[placeholder="Ex: 50.000,00"]').fill('2500');

    const dateInputs = page.locator('input[type="date"]');
    await dateInputs.nth(0).fill('2026-03-01');
    await dateInputs.nth(1).fill('2026-03-31');

    await page.getByRole('button', { name: 'Salvar campanha' }).click();
    const createResult = await Promise.race([
      page.waitForSelector('text=Campanha criada com sucesso.', { timeout: 30000 }).then(() => 'success'),
      page.waitForSelector('text=Erro ao criar campanha', { timeout: 30000 }).then(() => 'error'),
      page.waitForSelector('text=Falha ao criar campanha', { timeout: 30000 }).then(() => 'error'),
      page.waitForSelector('text=Preencha nome, budget e periodo da campanha.', { timeout: 30000 }).then(() => 'validation')
    ]).catch(() => 'timeout');

    if (createResult !== 'success') {
      const pageText = await page.locator('body').innerText().catch(() => 'sem conteudo');
      throw new Error(`Criacao de campanha sem sucesso (${createResult}). Trecho: ${pageText.slice(0, 700)}`);
    }

    await page.waitForSelector(`text=${state.campaignName}`);
    log('✅ Campanha criada e visível no histórico');

    const getCampaignCard = () => page.locator(
      `xpath=//div[normalize-space()="${state.campaignName}"]/ancestor::div[.//button[normalize-space()="Excluir"]][1]`
    ).first();

    log('▶ Editando campanha pelo histórico');
    const campaignCardForEdit = getCampaignCard();
    await campaignCardForEdit.scrollIntoViewIfNeeded();
    await campaignCardForEdit.getByRole('button', { name: /^Editar$/ }).click();
    await Promise.all([
      page.getByRole('button', { name: 'Atualizar campanha' }).waitFor({ state: 'visible', timeout: 20000 }),
      campaignCardForEdit.getByText('Em edição').waitFor({ state: 'visible', timeout: 20000 })
    ]);

    const form = page.locator('form').first();
    await form.evaluate((node) => node.requestSubmit());
    const updateResult = await Promise.race([
      page.waitForSelector('text=Campanha atualizada com sucesso.', { timeout: 20000 }).then(() => 'success'),
      page.waitForSelector('text=Erro ao atualizar campanha', { timeout: 20000 }).then(() => 'error'),
      page.waitForSelector('text=Falha ao atualizar campanha', { timeout: 20000 }).then(() => 'error')
    ]).catch(() => 'timeout');

    if (updateResult !== 'success') {
      const pageText = await page.locator('body').innerText();
      throw new Error(`Atualização não confirmou sucesso (${updateResult}). Trecho: ${pageText.slice(0, 500)}`);
    }
    log('✅ Campanha atualizada com sucesso');

    log('▶ Excluindo campanha pelo histórico');
    const campaignCardForDelete = getCampaignCard();
    const deleteButton = campaignCardForDelete.locator('button', { hasText: 'Excluir' }).first();
    try {
      await deleteButton.waitFor({ state: 'visible', timeout: 15000 });
    } catch {
      const buttonTexts = await page.locator('button').allTextContents();
      throw new Error(`Botão Excluir não encontrado. Botões visíveis: ${buttonTexts.join(' | ')}`);
    }
    await deleteButton.click();
    await page.waitForSelector('text=Campanha removida com sucesso.');

    const remaining = await page.locator(`text=${state.campaignName}`).count();
    if (remaining > 0) {
      throw new Error('Campanha ainda presente após exclusão');
    }
    log('✅ Campanha removida e não aparece no histórico');

    const durationSeconds = ((Date.now() - startedAt) / 1000).toFixed(1);
    log('════════════════════════════════════════════════════════════════');
    log(`RESULTADO: PASS (tempo ${durationSeconds}s)`);
    log('════════════════════════════════════════════════════════════════');
  } finally {
    await context.close();
    await browser.close();
  }
}

run().catch((error) => {
  log('════════════════════════════════════════════════════════════════');
  log(`RESULTADO: FAIL — ${error.message}`);
  log('════════════════════════════════════════════════════════════════');
  process.exit(1);
});
