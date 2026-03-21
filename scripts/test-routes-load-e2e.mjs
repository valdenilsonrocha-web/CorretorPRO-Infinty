#!/usr/bin/env node

import { chromium } from 'playwright';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://127.0.0.1:5173';
const API_BASE = process.env.API_URL || 'http://127.0.0.1:5000';
const TEST_TIMEOUT_MS = Number(process.env.UI_E2E_TIMEOUT_MS || 45000);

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
    throw new Error(`${label} indisponivel em ${url}. ${error.message}`);
  }
}

function getMockAuth() {
  return {
    token: 'mockToken',
    user: {
      id: '507f1f77bcf86cd799439011',
      name: 'Admin Master',
      email: 'admin@corretorpro.com',
      plan: 'enterprise',
      userType: 'builder'
    }
  };
}

async function runRouteBatch(browser, auth, profileName, seed, routes) {
  log(`\n▶ Perfil ${profileName}: validando ${routes.length} rotas`);
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(TEST_TIMEOUT_MS);

  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(String(err?.stack || err?.message || err)));

  await page.addInitScript((payload) => {
    localStorage.setItem('token', payload.token);
    localStorage.setItem('user', JSON.stringify(payload.user));
    localStorage.setItem('plan', payload.plan);
    localStorage.setItem('userType', payload.userType);
    if (payload.tipoAnunciante) {
      localStorage.setItem('tipoAnunciante', payload.tipoAnunciante);
    } else {
      localStorage.removeItem('tipoAnunciante');
    }
  }, {
    token: auth.token,
    user: { ...auth.user, userType: seed.userType },
    plan: seed.plan,
    userType: seed.userType,
    tipoAnunciante: seed.tipoAnunciante || ''
  });

  const failures = [];

  for (const route of routes) {
    try {
      await page.goto(`${FRONTEND_URL}${route}`, { waitUntil: 'domcontentloaded' });
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});

      const currentUrl = page.url();
      if (currentUrl.includes('/login')) {
        failures.push(`${route}: redirecionou para /login`);
        continue;
      }

      const metrics = await page.evaluate(() => ({
        bodyHtmlLen: document.body?.innerHTML?.length || 0,
        rootChildren: document.getElementById('root')?.children?.length || 0
      })).catch(() => ({ bodyHtmlLen: 0, rootChildren: 0 }));

      if (metrics.rootChildren === 0 || metrics.bodyHtmlLen < 200) {
        failures.push(`${route}: pagina vazia (rootChildren=${metrics.rootChildren}, htmlLen=${metrics.bodyHtmlLen})`);
        continue;
      }
    } catch (error) {
      failures.push(`${route}: ${error.message}`);
    }
  }

  if (pageErrors.length > 0) {
    failures.push(`pageerror: ${pageErrors[0]}`);
  }

  await context.close();
  return failures;
}

async function run() {
  const startedAt = Date.now();

  log('════════════════════════════════════════════════════════════════');
  log('UI E2E — CARGA DE ROTAS PRINCIPAIS');
  log('════════════════════════════════════════════════════════════════');

  log('▶ Pre-check de servicos');
  await ensureServer(`${API_BASE}/status`, 'Backend');
  await ensureServer(FRONTEND_URL, 'Frontend');
  log('✅ Backend e Frontend disponiveis');

  const auth = getMockAuth();
  log('✅ Seed de autenticacao mock carregado');

  const browser = await chromium.launch({ headless: true });

  try {
    const brokerFailures = await runRouteBatch(
      browser,
      auth,
      'broker',
      { userType: 'broker', plan: 'enterprise' },
      [
        '/dashboard', '/clients', '/properties', '/pipeline', '/proposals', '/tasks',
        '/analytics', '/goals', '/gamification', '/financing', '/lessons', '/coach-ia',
        '/meu-dia', '/mais', '/privacy', '/settings', '/profile', '/documents', '/documents/new'
      ]
    );

    const builderFailures = await runRouteBatch(
      browser,
      auth,
      'builder-imobiliaria',
      { userType: 'builder', plan: 'enterprise', tipoAnunciante: 'imobiliaria' },
      [
        '/imobiliaria', '/anunciante', '/enterprise', '/anunciantes', '/team',
        '/empreendimento/novo', '/unidades/novo', '/campanhas/novo', '/campanhas/analytics',
        '/espelho-vendas'
      ]
    );

    const advertiserFailures = await runRouteBatch(
      browser,
      auth,
      'advertiser_individual',
      { userType: 'advertiser_individual', plan: 'enterprise', tipoAnunciante: 'proprietario' },
      ['/proprietario', '/anunciante/tipo', '/campanhas/novo', '/campanhas/analytics']
    );

    const failures = [...brokerFailures, ...builderFailures, ...advertiserFailures];

    if (failures.length > 0) {
      log('════════════════════════════════════════════════════════════════');
      log(`RESULTADO: FAIL — ${failures.length} problema(s)`);
      failures.slice(0, 20).forEach((f) => log(`- ${f}`));
      log('════════════════════════════════════════════════════════════════');
      process.exit(1);
    }

    const durationSeconds = ((Date.now() - startedAt) / 1000).toFixed(1);
    log('════════════════════════════════════════════════════════════════');
    log(`RESULTADO: PASS (tempo ${durationSeconds}s)`);
    log('════════════════════════════════════════════════════════════════');
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  log('════════════════════════════════════════════════════════════════');
  log(`RESULTADO: FAIL — ${error.message}`);
  log('════════════════════════════════════════════════════════════════');
  process.exit(1);
});
