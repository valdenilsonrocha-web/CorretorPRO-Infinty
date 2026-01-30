// Serviço de Simulação de Financiamento Imobiliário
// Baseado nas regras do SFH e SFI do mercado brasileiro

/**
 * Calcula financiamento pelo Sistema SAC (Sistema de Amortização Constante)
 * Usado pela Caixa e principais bancos brasileiros
 */
export const calculateSAC = (valorImovel, entrada, prazoMeses, taxaAnual, subsidio = 0) => {
  const valorFinanciado = Math.max(valorImovel - entrada - subsidio, 0);
  const taxaMensal = taxaAnual / 12 / 100;
  const amortizacaoMensal = valorFinanciado / prazoMeses;
  
  let saldoDevedor = valorFinanciado;
  const parcelas = [];
  let totalJuros = 0;
  let totalPago = 0;

  for (let mes = 1; mes <= prazoMeses; mes++) {
    const juros = saldoDevedor * taxaMensal;
    const prestacao = amortizacaoMensal + juros;
    
    totalJuros += juros;
    totalPago += prestacao;
    
    parcelas.push({
      numero: mes,
      prestacao: prestacao,
      amortizacao: amortizacaoMensal,
      juros: juros,
      saldoDevedor: saldoDevedor - amortizacaoMensal
    });
    
    saldoDevedor -= amortizacaoMensal;
  }

  return {
    tipo: 'SAC',
    valorFinanciado,
    primeiraParcela: parcelas[0].prestacao,
    ultimaParcela: parcelas[parcelas.length - 1].prestacao,
    totalJuros,
    totalPago,
    parcelas
  };
};

/**
 * Calcula financiamento pelo Sistema PRICE (Tabela Price)
 * Parcelas fixas, usado por vários bancos
 */
export const calculatePRICE = (valorImovel, entrada, prazoMeses, taxaAnual, subsidio = 0) => {
  const valorFinanciado = Math.max(valorImovel - entrada - subsidio, 0);
  const taxaMensal = taxaAnual / 12 / 100;
  
  // Fórmula Price: PMT = PV × (i × (1 + i)^n) / ((1 + i)^n - 1)
  const prestacaoFixa = valorFinanciado * 
    (taxaMensal * Math.pow(1 + taxaMensal, prazoMeses)) / 
    (Math.pow(1 + taxaMensal, prazoMeses) - 1);
  
  let saldoDevedor = valorFinanciado;
  const parcelas = [];
  let totalJuros = 0;
  let totalPago = 0;

  for (let mes = 1; mes <= prazoMeses; mes++) {
    const juros = saldoDevedor * taxaMensal;
    const amortizacao = prestacaoFixa - juros;
    
    totalJuros += juros;
    totalPago += prestacaoFixa;
    
    parcelas.push({
      numero: mes,
      prestacao: prestacaoFixa,
      amortizacao: amortizacao,
      juros: juros,
      saldoDevedor: saldoDevedor - amortizacao
    });
    
    saldoDevedor -= amortizacao;
  }

  return {
    tipo: 'PRICE',
    valorFinanciado,
    primeiraParcela: prestacaoFixa,
    ultimaParcela: prestacaoFixa,
    totalJuros,
    totalPago,
    parcelas
  };
};

/**
 * Valida os limites do SFH (Sistema Financeiro da Habitação)
 */
export const validateSFH = (valorImovel, entrada) => {
  const limiteValorImovel = 1500000; // R$ 1.5 milhão (2024)
  const percentualEntradaMinimo = 20; // 20% mínimo
  const percentualEntrada = (entrada / valorImovel) * 100;

  const erros = [];
  
  if (valorImovel > limiteValorImovel) {
    erros.push(`Valor do imóvel excede o limite do SFH (R$ ${limiteValorImovel.toLocaleString('pt-BR')})`);
  }
  
  if (percentualEntrada < percentualEntradaMinimo) {
    erros.push(`Entrada mínima de ${percentualEntradaMinimo}% não atingida`);
  }

  return {
    valido: erros.length === 0,
    erros,
    tipo: erros.length === 0 ? 'SFH' : 'SFI'
  };
};

/**
 * Calcula o CET (Custo Efetivo Total) incluindo taxas e seguros
 */
export const calculateCET = (valorFinanciado, totalPago, prazoMeses, taxasAdicionais = 0) => {
  // Taxas típicas do mercado brasileiro
  const seguroMIP = valorFinanciado * 0.0003; // Seguro MIP mensal (~0.03%)
  const seguroIncendio = valorFinanciado * 0.00015; // Seguro incêndio mensal
  const tarifaAdministrativa = 25; // R$ 25/mês média
  
  const custosMensais = seguroMIP + seguroIncendio + tarifaAdministrativa + taxasAdicionais;
  const custosTotal = custosMensais * prazoMeses;
  
  const totalComCustos = totalPago + custosTotal;
  const cetPercentual = ((totalComCustos / valorFinanciado - 1) / prazoMeses) * 12 * 100;

  return {
    seguroMIP: seguroMIP * prazoMeses,
    seguroIncendio: seguroIncendio * prazoMeses,
    tarifas: tarifaAdministrativa * prazoMeses,
    custosTotal,
    totalComCustos,
    cetAnual: cetPercentual
  };
};

/**
 * Compara SAC vs PRICE
 */
export const compareFinancing = (valorImovel, entrada, prazoMeses, taxaAnual, subsidio = 0) => {
  const sac = calculateSAC(valorImovel, entrada, prazoMeses, taxaAnual, subsidio);
  const price = calculatePRICE(valorImovel, entrada, prazoMeses, taxaAnual, subsidio);
  const sfhValidation = validateSFH(valorImovel, entrada);
  
  const cetSAC = calculateCET(sac.valorFinanciado, sac.totalPago, prazoMeses);
  const cetPRICE = calculateCET(price.valorFinanciado, price.totalPago, prazoMeses);

  return {
    sac: { ...sac, cet: cetSAC },
    price: { ...price, cet: cetPRICE },
    sfh: sfhValidation,
    economia: {
      sac: sac.totalJuros,
      price: price.totalJuros,
      diferenca: price.totalJuros - sac.totalJuros,
      percentual: ((price.totalJuros - sac.totalJuros) / price.totalJuros) * 100
    }
  };
};

/**
 * Calcula capacidade de pagamento (30% da renda)
 */
export const calculatePaymentCapacity = (rendaMensal) => {
  const percentualMaximo = 0.30; // 30% da renda
  const parcelaMaxima = rendaMensal * percentualMaximo;
  
  return {
    rendaMensal,
    percentualMaximo: percentualMaximo * 100,
    parcelaMaxima,
    recomendacao: parcelaMaxima * 0.8 // Recomenda-se 80% do máximo
  };
};

export default {
  calculateSAC,
  calculatePRICE,
  validateSFH,
  calculateCET,
  compareFinancing,
  calculatePaymentCapacity
};
