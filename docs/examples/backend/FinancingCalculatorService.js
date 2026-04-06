/**
 * backend/services/FinancingCalculatorService.js
 *
 * Serviço de Cálculo de Financiamento (Tabelas PRICE e SAC).
 * Substitui a lógica Python existente em frontend/src/calculator.py.
 * Segue SRP: apenas responsável por cálculos de financiamento.
 */

export class FinancingCalculatorService {
  /**
   * Simula financiamento pela Tabela PRICE (parcela fixa).
   * @param {Object} params
   * @param {number} params.propertyValue - Valor total do imóvel (R$)
   * @param {number} params.entryValue - Valor da entrada (R$)
   * @param {number} params.termMonths - Prazo em meses
   * @param {number} params.monthlyRate - Taxa de juros mensal (ex: 0.008 = 0.8%)
   * @returns {FinancingResult}
   */
  simulatePrice({ propertyValue, entryValue, termMonths, monthlyRate }) {
    this.#validate({ propertyValue, entryValue, termMonths, monthlyRate });

    const financedAmount = propertyValue - entryValue;
    const r = monthlyRate;
    const n = termMonths;

    // Fórmula PRICE: PMT = PV * [r(1+r)^n] / [(1+r)^n - 1]
    const monthlyPayment = financedAmount * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

    const installments = [];
    let balance = financedAmount;

    for (let month = 1; month <= n; month++) {
      const interest = balance * r;
      const amortization = monthlyPayment - interest;
      balance -= amortization;

      installments.push({
        month,
        payment: this.#round(monthlyPayment),
        interest: this.#round(interest),
        amortization: this.#round(amortization),
        balance: this.#round(Math.max(0, balance)),
      });
    }

    const totalPaid = entryValue + monthlyPayment * n;
    const totalInterest = totalPaid - propertyValue;

    return {
      table: 'PRICE',
      propertyValue,
      entryValue,
      financedAmount: this.#round(financedAmount),
      termMonths,
      monthlyRate,
      monthlyPayment: this.#round(monthlyPayment),
      firstPayment: this.#round(monthlyPayment),
      lastPayment: this.#round(monthlyPayment),
      totalPaid: this.#round(totalPaid),
      totalInterest: this.#round(totalInterest),
      installments,
    };
  }

  /**
   * Simula financiamento pela Tabela SAC (amortização constante, parcela decrescente).
   * @param {Object} params - Mesmos parâmetros do simulatePrice
   * @returns {FinancingResult}
   */
  simulateSAC({ propertyValue, entryValue, termMonths, monthlyRate }) {
    this.#validate({ propertyValue, entryValue, termMonths, monthlyRate });

    const financedAmount = propertyValue - entryValue;
    const r = monthlyRate;
    const n = termMonths;

    // Amortização constante: A = PV / n
    const amortization = financedAmount / n;

    const installments = [];
    let balance = financedAmount;
    let totalPaid = entryValue;

    for (let month = 1; month <= n; month++) {
      const interest = balance * r;
      const payment = amortization + interest;
      balance -= amortization;
      totalPaid += payment;

      installments.push({
        month,
        payment: this.#round(payment),
        interest: this.#round(interest),
        amortization: this.#round(amortization),
        balance: this.#round(Math.max(0, balance)),
      });
    }

    return {
      table: 'SAC',
      propertyValue,
      entryValue,
      financedAmount: this.#round(financedAmount),
      termMonths,
      monthlyRate,
      monthlyPayment: null, // variável no SAC
      firstPayment: this.#round(installments[0].payment),
      lastPayment: this.#round(installments[n - 1].payment),
      totalPaid: this.#round(totalPaid),
      totalInterest: this.#round(totalPaid - propertyValue),
      installments,
    };
  }

  /**
   * Calcula a renda mínima necessária para financiar (30% da renda como comprometimento máximo).
   * @param {number} monthlyPayment - Valor da parcela mensal
   * @param {number} commitmentRate - Taxa máxima de comprometimento (padrão 30%)
   * @returns {number} Renda mínima necessária
   */
  calculateMinimumIncome(monthlyPayment, commitmentRate = 0.3) {
    return this.#round(monthlyPayment / commitmentRate);
  }

  // --- Privado ---

  #validate({ propertyValue, entryValue, termMonths, monthlyRate }) {
    if (entryValue >= propertyValue) {
      throw new Error('Entrada não pode ser maior que o valor do imóvel');
    }
    if (termMonths <= 0 || termMonths > 420) {
      throw new Error('Prazo deve ser entre 1 e 420 meses');
    }
    if (monthlyRate <= 0 || monthlyRate > 0.05) {
      throw new Error('Taxa mensal deve ser entre 0 e 5%');
    }
  }

  #round(value) {
    return Math.round(value * 100) / 100;
  }
}
