#!/usr/bin/env node
/**
 * scripts/cron-lead-scoring.js
 *
 * Job de atualização de lead scores — executar a cada 6 horas.
 * Configura como cron no servidor ou com node-cron.
 *
 * Agendamento sugerido (crontab):
 *   0 0,6,12,18 * * * node /app/scripts/cron-lead-scoring.js
 *
 * Ou via node-cron em server.js:
 *   cron.schedule('0 0,6,12,18 * * *', () => runLeadScoring());
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import Client from '../backend/models/client.js';
import User from '../backend/models/user.js';
import { LeadScoringService } from '../backend/services/LeadScoringService.js';

const scoringService = new LeadScoringService();

async function runLeadScoring() {
  console.log(`\n📊 [${new Date().toISOString()}] Iniciando atualização de Lead Scores...`);

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ MongoDB conectado');

  const startTime = Date.now();
  let processed = 0;
  let updated = 0;

  // Processar em batches de 100 para não sobrecarregar
  const cursor = Client.find({ active: true }).lean().cursor();

  for await (const client of cursor) {
    const newScore = scoringService.calculateScore(client);
    const newSegment = scoringService.getSegment(newScore);

    if (newScore !== client.leadScore || newSegment !== client.segment) {
      await Client.findByIdAndUpdate(client._id, {
        leadScore: newScore,
        segment: newSegment,
      });
      updated++;
    }
    processed++;

    // Log de progresso a cada 500 clientes
    if (processed % 500 === 0) {
      console.log(`  ⏳ ${processed} clientes processados...`);
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`✅ Concluído: ${processed} clientes processados, ${updated} scores atualizados em ${elapsed}s`);

  await mongoose.disconnect();
}

// --- Cron de follow-up: disparar e-mails para leads frios ---
async function runFollowUpEmails() {
  console.log(`\n📧 [${new Date().toISOString()}] Verificando clientes para follow-up...`);

  await mongoose.connect(process.env.MONGODB_URI);

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const coldClients = await Client.find({
    active: true,
    segment: 'frio',
    email: { $exists: true, $ne: '' },
    $or: [
      { lastContactAt: { $lt: sevenDaysAgo } },
      { lastContactAt: { $exists: false } },
    ],
    nextFollowUpAt: { $lte: new Date() },
  }).lean();

  console.log(`📬 ${coldClients.length} clientes frios para follow-up`);

  for (const client of coldClients) {
    try {
      // Importar serviço de e-mail diretamente para follow-up
      const { EmailNotificationService } = await import('../backend/services/notifications/EmailNotificationService.js');
      const { NotificationService } = await import('../backend/services/NotificationService.js');
      const emailNotifier = new EmailNotificationService();
      const notifier = new NotificationService(null, emailNotifier);
      await notifier.sendFollowUpEmail(client);

      // Atualizar próxima data de follow-up (7 dias)
      await Client.findByIdAndUpdate(client._id, {
        nextFollowUpAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });
      console.log(`  ✅ Follow-up enviado para ${client.email}`);
    } catch (err) {
      console.error(`  ❌ Erro ao enviar follow-up para ${client.email}:`, err.message);
    }
  }

  await mongoose.disconnect();
}

// --- Cron de SLA do pipeline ---
async function runDealSlaAlerts() {
  console.log(`\n⚠️ [${new Date().toISOString()}] Verificando SLA do pipeline...`);

  await mongoose.connect(process.env.MONGODB_URI);

  // Importar modelo Deal
  const { default: Deal } = await import('../backend/models/Deal.js');

  const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);

  const stalledDeals = await Deal.find({
    stage: { $nin: ['fechado', 'perdido'] },
    lastActivityAt: { $lt: twoDaysAgo },
    slaAlertSent: { $ne: true },
  }).populate('agentId', 'name email').lean();

  console.log(`🚨 ${stalledDeals.length} negócios sem atividade há mais de 48h`);

  for (const deal of stalledDeals) {
    try {
      const { FcmPushNotifier } = await import('../backend/services/notifications/FcmPushNotifier.js');
      const { EmailNotificationService } = await import('../backend/services/notifications/EmailNotificationService.js');
      const { NotificationService } = await import('../backend/services/NotificationService.js');
      const notifier = new NotificationService(new FcmPushNotifier(), new EmailNotificationService());
      await notifier.notifyDealUpdate(
        String(deal.agentId._id),
        { ...deal, stage: `${deal.stage} (SEM ATIVIDADE)` },
        deal.stage,
      );

      await Deal.findByIdAndUpdate(deal._id, { slaAlertSent: true });
    } catch (err) {
      console.error(`  ❌ Erro ao enviar alerta SLA para deal ${deal._id}:`, err.message);
    }
  }

  await mongoose.disconnect();
}

// --- Entry point ---
const job = process.argv[2] || 'scoring';

(async () => {
  try {
    if (job === 'scoring') await runLeadScoring();
    else if (job === 'follow-up') await runFollowUpEmails();
    else if (job === 'sla') await runDealSlaAlerts();
    else console.error(`Job desconhecido: ${job}. Use: scoring | follow-up | sla`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Erro fatal:', err);
    process.exit(1);
  }
})();
