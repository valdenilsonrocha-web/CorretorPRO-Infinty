#!/usr/bin/env node
/**
 * scripts/sync-portals-cron.js
 *
 * Job de sincronização com portais imobiliários (ZAP/VivaReal).
 * Agendamento sugerido (crontab):
 *   0 2 * * * node /app/scripts/sync-portals-cron.js
 * (Roda toda madrugada às 02:00)
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import { createPortalSyncService } from '../backend/integrations/PortalSyncService.js';

async function main() {
  console.log(`\n🔄 [${new Date().toISOString()}] Iniciando sincronização com portais...`);

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ MongoDB conectado');

  const service = createPortalSyncService();
  const results = await service.syncAll();

  console.log(`\n📊 Resultado:`, results);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('❌ Erro fatal:', err);
  process.exit(1);
});
