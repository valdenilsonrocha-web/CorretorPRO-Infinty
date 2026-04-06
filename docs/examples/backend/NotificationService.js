/**
 * backend/services/NotificationService.js
 *
 * Serviço centralizado de notificações (push + in-app + email).
 * Segue ISP: cada método lida com um tipo de canal separado.
 * Segue DIP: adaptadores de canal são injetados no construtor.
 */

import Notification from '../models/Notification.js';

export class NotificationService {
  /**
   * @param {IPushNotifier} pushNotifier - Adaptador de push (FCM)
   * @param {IEmailNotifier} emailNotifier - Adaptador de e-mail
   */
  constructor(pushNotifier, emailNotifier) {
    this.push = pushNotifier;
    this.email = emailNotifier;
  }

  /**
   * Notifica corretor sobre novo lead atribuído.
   * @param {string} agentId - ID do corretor
   * @param {Object} client - Dados do cliente
   */
  async notifyNewLead(agentId, client) {
    const notification = await this.#saveInApp(agentId, {
      type: 'new_lead',
      title: '🎯 Novo Lead!',
      message: `${client.name} (${client.phone}) foi atribuído a você`,
      data: { clientId: client._id },
    });

    await this.push.sendToUser(agentId, {
      title: notification.title,
      body: notification.message,
      data: { type: 'new_lead', clientId: String(client._id) },
    });

    return notification;
  }

  /**
   * Notifica corretor sobre atualização de negócio no pipeline.
   * @param {string} agentId
   * @param {Object} deal - Dados do negócio
   * @param {string} previousStage
   */
  async notifyDealUpdate(agentId, deal, previousStage) {
    const notification = await this.#saveInApp(agentId, {
      type: 'deal_update',
      title: '📊 Pipeline Atualizado',
      message: `Negócio movido de "${previousStage}" para "${deal.stage}"`,
      data: { dealId: deal._id },
    });

    await this.push.sendToUser(agentId, {
      title: notification.title,
      body: notification.message,
      data: { type: 'deal_update', dealId: String(deal._id) },
    });

    return notification;
  }

  /**
   * Lembrete de tarefa próxima do vencimento.
   * @param {string} userId
   * @param {Object} task
   */
  async notifyTaskReminder(userId, task) {
    const dueStr = new Date(task.dueDate).toLocaleString('pt-BR');

    await this.#saveInApp(userId, {
      type: 'task_reminder',
      title: '⏰ Lembrete de Tarefa',
      message: `"${task.title}" vence em ${dueStr}`,
      data: { taskId: task._id },
    });

    await this.push.sendToUser(userId, {
      title: '⏰ Tarefa próxima!',
      body: task.title,
      data: { type: 'task_reminder', taskId: String(task._id) },
    });
  }

  /**
   * Notifica conquista de badge na gamificação.
   * @param {string} userId
   * @param {Object} badge - { name, description, icon }
   */
  async notifyBadgeEarned(userId, badge) {
    await this.#saveInApp(userId, {
      type: 'badge_earned',
      title: `🏅 Nova Conquista: ${badge.name}!`,
      message: badge.description,
      data: { badge },
    });

    await this.push.sendToUser(userId, {
      title: `🏅 ${badge.name}`,
      body: badge.description,
      data: { type: 'badge_earned' },
    });
  }

  /**
   * Envia e-mail de follow-up para clientes frios.
   * @param {Object} client
   */
  async sendFollowUpEmail(client) {
    await this.email.send({
      to: client.email,
      subject: `${client.name}, temos imóveis que combinam com você!`,
      template: 'follow-up',
      variables: {
        clientName: client.name,
        unsubscribeUrl: `${process.env.APP_URL}/privacy/unsubscribe/${client._id}`,
      },
    });
  }

  // --- Privado ---

  async #saveInApp(userId, { type, title, message, data }) {
    return Notification.create({ userId, type, title, message, data });
  }
}
