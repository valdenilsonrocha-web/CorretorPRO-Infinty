// Serviço de Análise de Crédito e Risco do Comprador
// Simula integração com bureaus de crédito (Serasa, SPC, etc.)

/**
 * Gera score de crédito baseado em diversos fatores
 */
const generateCreditScore = (cpf, idade, renda, tempoEmprego) => {
  // Simulação de score (em produção, integraria com Serasa/SPC)
  let score = 600;
  
  // Idade influencia (25-55 anos = melhor score)
  if (idade >= 25 && idade <= 55) score += 50;
  else if (idade >= 18 && idade < 25) score += 20;
  else if (idade > 55 && idade <= 65) score += 30;
  
  // Renda influencia
  if (renda >= 20000) score += 100;
  else if (renda >= 10000) score += 70;
  else if (renda >= 5000) score += 40;
  else if (renda >= 3000) score += 20;
  
  // Tempo de emprego (estabilidade)
  if (tempoEmprego >= 60) score += 80; // 5+ anos
  else if (tempoEmprego >= 36) score += 50; // 3+ anos
  else if (tempoEmprego >= 24) score += 30; // 2+ anos
  else if (tempoEmprego >= 12) score += 15; // 1+ ano
  
  // Adiciona variação aleatória simulando histórico real
  const variacao = Math.floor(Math.random() * 100) - 50;
  score += variacao;
  
  // Limita entre 0 e 1000
  return Math.max(0, Math.min(1000, score));
};

/**
 * Gera análise completa de dívidas
 */
const analyzeDividas = (cpf, renda) => {
  // Simula consulta a bureaus de crédito
  const temDividas = Math.random() > 0.4; // 60% tem alguma dívida
  
  if (!temDividas) {
    return {
      total: 0,
      quantidade: 0,
      detalhes: [],
      status: 'limpo',
      comprometimentoRenda: 0
    };
  }
  
  const tipos = [
    { tipo: 'Cartão de Crédito', banco: 'Nubank', risco: 'baixo' },
    { tipo: 'Cartão de Crédito', banco: 'Itaú', risco: 'baixo' },
    { tipo: 'Empréstimo Pessoal', banco: 'Bradesco', risco: 'médio' },
    { tipo: 'Financiamento Veículo', banco: 'Banco Pan', risco: 'médio' },
    { tipo: 'Cheque Especial', banco: 'Santander', risco: 'alto' },
    { tipo: 'Crédito Consignado', banco: 'BMG', risco: 'baixo' }
  ];
  
  const numDividas = Math.floor(Math.random() * 4) + 1;
  const dividas = [];
  let totalDividas = 0;
  
  for (let i = 0; i < numDividas; i++) {
    const divida = tipos[Math.floor(Math.random() * tipos.length)];
    const valor = Math.floor(Math.random() * renda * 0.5) + 100;
    totalDividas += valor;
    
    dividas.push({
      ...divida,
      valor,
      parcelas: Math.floor(Math.random() * 48) + 6,
      atraso: Math.random() > 0.85 ? Math.floor(Math.random() * 60) : 0
    });
  }
  
  const comprometimento = (totalDividas / renda) * 100;
  
  return {
    total: totalDividas,
    quantidade: dividas.length,
    detalhes: dividas,
    status: comprometimento > 50 ? 'crítico' : comprometimento > 30 ? 'atenção' : 'controlado',
    comprometimentoRenda: comprometimento
  };
};

/**
 * Consulta processos judiciais (simulado)
 */
const analyzeProcessosJudiciais = (cpf, nome) => {
  const temProcessos = Math.random() > 0.7; // 30% tem processos
  
  if (!temProcessos) {
    return {
      quantidade: 0,
      processos: [],
      risco: 'nenhum'
    };
  }
  
  const tiposProcessos = [
    { tipo: 'Ação de Cobrança', valor: 5000, status: 'Em andamento', risco: 'médio' },
    { tipo: 'Ação Trabalhista', valor: 15000, status: 'Em andamento', risco: 'alto' },
    { tipo: 'Ação Cível', valor: 3000, status: 'Arquivado', risco: 'baixo' },
    { tipo: 'Execução Fiscal', valor: 8000, status: 'Em andamento', risco: 'alto' },
    { tipo: 'Ação Consumerista', valor: 2000, status: 'Concluído', risco: 'baixo' }
  ];
  
  const numProcessos = Math.floor(Math.random() * 3) + 1;
  const processos = [];
  
  for (let i = 0; i < numProcessos; i++) {
    const processo = tiposProcessos[Math.floor(Math.random() * tiposProcessos.length)];
    processos.push({
      ...processo,
      numero: `${Math.floor(Math.random() * 9000000) + 1000000}-${new Date().getFullYear() - Math.floor(Math.random() * 5)}`,
      tribunal: ['TJSP', 'TJRJ', 'TJMG', 'TRT-2'][Math.floor(Math.random() * 4)]
    });
  }
  
  const riscoGeral = processos.some(p => p.risco === 'alto') ? 'alto' : 
                     processos.some(p => p.risco === 'médio') ? 'médio' : 'baixo';
  
  return {
    quantidade: processos.length,
    processos,
    risco: riscoGeral
  };
};

/**
 * Consulta restrições em órgãos de proteção ao crédito
 */
const analyzeRestricoes = (cpf) => {
  const temRestricao = Math.random() > 0.65; // 35% tem restrição
  
  if (!temRestricao) {
    return {
      serasa: false,
      spc: false,
      protestos: false,
      chequesSemFundo: false,
      status: 'limpo'
    };
  }
  
  return {
    serasa: Math.random() > 0.5,
    spc: Math.random() > 0.5,
    protestos: Math.random() > 0.7,
    chequesSemFundo: Math.random() > 0.8,
    status: 'com_restricao',
    detalhes: {
      serasa: Math.random() > 0.5 ? {
        desde: new Date(Date.now() - Math.random() * 365 * 2 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR'),
        valor: Math.floor(Math.random() * 10000) + 500
      } : null,
      spc: Math.random() > 0.5 ? {
        desde: new Date(Date.now() - Math.random() * 365 * 2 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR'),
        valor: Math.floor(Math.random() * 8000) + 300
      } : null
    }
  };
};

/**
 * Análise de emprego e estabilidade financeira
 */
const analyzeEstabilidadeFinanceira = (tempoEmprego, tipoVinculo, renda) => {
  let pontos = 0;
  let observacoes = [];
  
  // Tipo de vínculo
  if (tipoVinculo === 'CLT') {
    pontos += 50;
    observacoes.push('✅ Vínculo CLT é muito positivo para financiamento');
  } else if (tipoVinculo === 'Servidor Público') {
    pontos += 70;
    observacoes.push('✅ Servidor público tem excelente aceitação nos bancos');
  } else if (tipoVinculo === 'Empresário') {
    pontos += 30;
    observacoes.push('⚠️ Empresários precisam comprovar faturamento constante');
  } else if (tipoVinculo === 'Autônomo') {
    pontos += 20;
    observacoes.push('⚠️ Autônomos enfrentam mais restrições bancárias');
  }
  
  // Tempo de emprego
  if (tempoEmprego >= 60) {
    pontos += 40;
    observacoes.push('✅ Mais de 5 anos no emprego demonstra estabilidade');
  } else if (tempoEmprego >= 24) {
    pontos += 25;
    observacoes.push('✅ Tempo no emprego adequado');
  } else if (tempoEmprego < 12) {
    pontos += 5;
    observacoes.push('⚠️ Menos de 1 ano no emprego pode dificultar aprovação');
  }
  
  // Renda
  if (renda >= 15000) {
    pontos += 30;
    observacoes.push('✅ Renda elevada facilita muito a aprovação');
  } else if (renda >= 8000) {
    pontos += 20;
  } else if (renda < 3000) {
    observacoes.push('⚠️ Renda limitada pode restringir valor financiado');
  }
  
  return {
    pontos,
    nivel: pontos >= 80 ? 'excelente' : pontos >= 60 ? 'bom' : pontos >= 40 ? 'regular' : 'insuficiente',
    observacoes
  };
};

/**
 * Análise completa com IA do comprador
 */
export const performCreditAnalysis = (buyerData) => {
  const {
    cpf,
    nome,
    idade,
    renda,
    tempoEmprego,
    tipoVinculo
  } = buyerData;
  
  // Simula tempo de processamento de APIs externas
  const score = generateCreditScore(cpf, idade, renda, tempoEmprego);
  const dividas = analyzeDividas(cpf, renda);
  const processos = analyzeProcessosJudiciais(cpf, nome);
  const restricoes = analyzeRestricoes(cpf);
  const estabilidade = analyzeEstabilidadeFinanceira(tempoEmprego, tipoVinculo, renda);
  
  // Análise de risco geral com IA
  let riscoGeral = 'baixo';
  let probabilidadeAprovacao = 85;
  let recomendacoes = [];
  
  // Fatores negativos
  if (score < 500) {
    riscoGeral = 'alto';
    probabilidadeAprovacao -= 40;
    recomendacoes.push('🚨 Score muito baixo - é essencial aumentá-lo antes de solicitar financiamento');
  } else if (score < 700) {
    probabilidadeAprovacao -= 15;
    recomendacoes.push('⚠️ Score pode ser melhorado para obter melhores condições');
  }
  
  if (restricoes.status === 'com_restricao') {
    riscoGeral = 'alto';
    probabilidadeAprovacao -= 50;
    recomendacoes.push('🚨 CRÍTICO: Regularize as restrições em seu CPF antes de solicitar financiamento');
  }
  
  if (dividas.comprometimentoRenda > 50) {
    riscoGeral = 'alto';
    probabilidadeAprovacao -= 30;
    recomendacoes.push('🚨 Comprometimento de renda muito alto - renegocie suas dívidas');
  } else if (dividas.comprometimentoRenda > 30) {
    probabilidadeAprovacao -= 15;
    recomendacoes.push('⚠️ Reduza o comprometimento da renda para melhorar aprovação');
  }
  
  if (processos.risco === 'alto') {
    probabilidadeAprovacao -= 25;
    recomendacoes.push('⚠️ Processos judiciais em andamento podem dificultar aprovação');
  }
  
  if (estabilidade.nivel === 'insuficiente') {
    probabilidadeAprovacao -= 20;
    recomendacoes.push('⚠️ Melhore sua estabilidade profissional');
  }
  
  // Fatores positivos
  if (score > 800) {
    recomendacoes.push('✅ Excelente score! Você tem alta chance de aprovação com boas taxas');
  }
  
  if (restricoes.status === 'limpo') {
    recomendacoes.push('✅ CPF sem restrições é fundamental para aprovação');
  }
  
  if (dividas.comprometimentoRenda < 20) {
    recomendacoes.push('✅ Baixo comprometimento de renda é muito positivo');
  }
  
  if (estabilidade.nivel === 'excelente') {
    recomendacoes.push('✅ Excelente estabilidade profissional');
  }
  
  // Ajusta risco geral
  if (probabilidadeAprovacao >= 70) riscoGeral = 'baixo';
  else if (probabilidadeAprovacao >= 50) riscoGeral = 'médio';
  else riscoGeral = 'alto';
  
  // Recomendações personalizadas de bancos
  const bancosRecomendados = [];
  if (probabilidadeAprovacao >= 70) {
    bancosRecomendados.push(
      { nome: 'Caixa Econômica Federal', taxa: 8.5, motivo: 'Melhor taxa SFH' },
      { nome: 'Banco do Brasil', taxa: 9.0, motivo: 'Boas condições para score alto' },
      { nome: 'Itaú', taxa: 9.5, motivo: 'Processo rápido' }
    );
  } else if (probabilidadeAprovacao >= 50) {
    bancosRecomendados.push(
      { nome: 'Bradesco', taxa: 10.5, motivo: 'Aceita perfis moderados' },
      { nome: 'Santander', taxa: 10.8, motivo: 'Flexível com documentação' }
    );
  } else {
    bancosRecomendados.push(
      { nome: 'Crefisa', taxa: 12.5, motivo: 'Aceita restrições' },
      { nome: 'BMG', taxa: 13.0, motivo: 'Especializado em consignado' }
    );
  }
  
  return {
    score,
    classificacao: score >= 800 ? 'Excelente' : 
                    score >= 700 ? 'Bom' : 
                    score >= 600 ? 'Regular' : 
                    score >= 500 ? 'Ruim' : 'Muito Ruim',
    dividas,
    processos,
    restricoes,
    estabilidade,
    riscoGeral,
    probabilidadeAprovacao: Math.max(5, Math.min(95, probabilidadeAprovacao)),
    recomendacoes,
    bancosRecomendados,
    dataAnalise: new Date().toLocaleString('pt-BR')
  };
};

export default {
  performCreditAnalysis
};
