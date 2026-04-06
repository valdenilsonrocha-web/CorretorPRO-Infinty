/**
 * backend/services/LeadScoringService.js
 *
 * Serviço de Lead Scoring — calcula pontuação de 0 a 100 para clientes.
 * Segue SRP: apenas responsável por pontuação de leads.
 * Segue DIP: não depende diretamente do Mongoose.
 */

const SCORE_RULES = {
  recentInteraction: 5,       // +5 por interação nos últimos 7 dias
  budgetMatch: 20,            // +20 se orçamento compatível com imóveis disponíveis
  profileComplete: 10,        // +10 se perfil preenchido
  visitScheduled: 15,         // +15 se visita agendada recentemente
  inactivityPenaltyPerWeek: 2, // -2 por semana sem contato (após 7 dias)
  maxScore: 100,
  minScore: 0,
};

export class LeadScoringService {
  /**
   * Calcula o score de um cliente com base nas suas interações e perfil.
   * @param {Object} client - Dados do cliente (interactions[], lastContactAt, profile)
   * @returns {number} Score entre 0 e 100
   */
  calculateScore(client) {
    let score = 0;
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    // Pontuação por interações recentes
    const recentInteractions = (client.interactions || []).filter(
      (i) => now - new Date(i.createdAt).getTime() < sevenDaysMs,
    );
    score += recentInteractions.length * SCORE_RULES.recentInteraction;

    // Pontuação por perfil completo
    if (this.#isProfileComplete(client.profile)) {
      score += SCORE_RULES.profileComplete;
    }

    // Bonificação por visita recente
    const hasRecentVisit = recentInteractions.some((i) => i.type === 'visit');
    if (hasRecentVisit) score += SCORE_RULES.visitScheduled;

    // Penalização por inatividade
    if (client.lastContactAt) {
      const daysSinceContact = (now - new Date(client.lastContactAt).getTime()) / (24 * 60 * 60 * 1000);
      if (daysSinceContact > 7) {
        const weeksInactive = Math.floor((daysSinceContact - 7) / 7);
        score -= weeksInactive * SCORE_RULES.inactivityPenaltyPerWeek;
      }
    }

    return Math.max(SCORE_RULES.minScore, Math.min(SCORE_RULES.maxScore, Math.round(score)));
  }

  /**
   * Determina o segmento do cliente com base no score.
   * @param {number} score
   * @returns {'frio' | 'morno' | 'quente'}
   */
  getSegment(score) {
    if (score >= 70) return 'quente';
    if (score >= 30) return 'morno';
    return 'frio';
  }

  /**
   * Verifica se o perfil de busca do cliente está suficientemente preenchido.
   * @param {Object} profile
   * @returns {boolean}
   */
  #isProfileComplete(profile) {
    if (!profile) return false;
    return !!(
      profile.type &&
      profile.budget?.min !== undefined &&
      profile.budget?.max !== undefined &&
      profile.propertyTypes?.length > 0
    );
  }
}
