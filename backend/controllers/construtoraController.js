const { randomUUID } = require('crypto');
const Unidade = require('../models/Unidade');
const Empreendimento = require('../models/Empreendimento');

// Dados em memória para protótipo
let inventory = [
  { id: randomUUID(), unidade: 'A-101', tipologia: '2Q 65m²', preco: 285000, status: 'disponivel', vista: 'Parque', andar: 1, torre: 'A', empreendimento: 'Central Plaza' },
  { id: randomUUID(), unidade: 'A-302', tipologia: '3Q 82m²', preco: 365000, status: 'reservado', vista: 'Cidade', andar: 3, torre: 'A', empreendimento: 'Central Plaza' },
  { id: randomUUID(), unidade: 'A-504', tipologia: 'Studio 38m²', preco: 215000, status: 'disponivel', vista: 'Piscina', andar: 5, torre: 'A', empreendimento: 'Central Plaza' },
  { id: randomUUID(), unidade: 'B-803', tipologia: '3Q 90m²', preco: 425000, status: 'vendido', vista: 'Mar', andar: 8, torre: 'B', empreendimento: 'Central Plaza' },
  { id: randomUUID(), unidade: 'B-1201', tipologia: 'Cob 140m²', preco: 890000, status: 'disponivel', vista: 'Mar', andar: 12, torre: 'B', empreendimento: 'Central Plaza' },
];

let reservas = [
  { id: randomUUID(), unidade: 'A-302', cliente: 'Maria Santos', status: 'Reservado', expira: '2h', documentos: 'Parcial' },
  { id: randomUUID(), unidade: 'A-101', cliente: 'João Silva', status: 'Proposta', expira: '6h', documentos: 'Completo' },
  { id: randomUUID(), unidade: 'B-803', cliente: 'Carlos Lima', status: 'Dossiê', expira: '12h', documentos: 'Pendente' },
];

let pipeline = [
  { etapa: 'Lead', count: 42, vgv: 12.4 },
  { etapa: 'Qualificado', count: 28, vgv: 9.1 },
  { etapa: 'Visita', count: 16, vgv: 6.3 },
  { etapa: 'Proposta', count: 9, vgv: 4.8 },
  { etapa: 'Crédito', count: 6, vgv: 3.5 },
  { etapa: 'Assinatura', count: 4, vgv: 2.7 },
];

let campanhas = [
  { id: randomUUID(), nome: 'Campanha Vista Mar', canal: 'Meta Ads', budget: 8000, leads: 320, cpl: 25, status: 'ativa' },
  { id: randomUUID(), nome: 'Feirão Minha Casa', canal: 'Google', budget: 6000, leads: 210, cpl: 28, status: 'ativa' },
  { id: randomUUID(), nome: 'Influencers Locais', canal: 'Social', budget: 3000, leads: 90, cpl: 33, status: 'teste' },
];

let materiais = [
  { id: randomUUID(), tipo: 'Planta Baixa', nome: 'Torre A - 2Q 65m²', versao: 'v3', tamanho: '2.1MB' },
  { id: randomUUID(), tipo: 'Render', nome: 'Fachada Torre B', versao: 'v2', tamanho: '5.4MB' },
  { id: randomUUID(), tipo: 'Memorial', nome: 'Memorial Descritivo Geral', versao: 'v1', tamanho: '1.2MB' },
  { id: randomUUID(), tipo: 'Vídeo', nome: 'Tour 360 - Decorado', versao: 'v4', tamanho: '18MB' },
];

const biByPeriod = {
  '30d': {
    vgvTotal: 12400000,
    vgvMeta: 20000000,
    vso: 3.8,
    absorcao: 7.5,
    cac: 182,
    canaisTop: [
      { canal: 'Meta Ads', vgv: 5200000, leads: 820, cpl: 22 },
      { canal: 'Google', vgv: 3600000, leads: 540, cpl: 29 },
      { canal: 'Parcerias', vgv: 2200000, leads: 180, cpl: 0 },
    ]
  },
  '60d': {
    vgvTotal: 18200000,
    vgvMeta: 26000000,
    vso: 4.1,
    absorcao: 8.1,
    cac: 176,
    canaisTop: [
      { canal: 'Meta Ads', vgv: 7800000, leads: 1300, cpl: 24 },
      { canal: 'Google', vgv: 5400000, leads: 860, cpl: 30 },
      { canal: 'Parcerias', vgv: 3200000, leads: 260, cpl: 0 },
    ]
  },
  '90d': {
    vgvTotal: 24200000,
    vgvMeta: 32000000,
    vso: 4.4,
    absorcao: 8.6,
    cac: 170,
    canaisTop: [
      { canal: 'Meta Ads', vgv: 10200000, leads: 1760, cpl: 23 },
      { canal: 'Google', vgv: 7800000, leads: 1200, cpl: 29 },
      { canal: 'Parcerias', vgv: 4200000, leads: 340, cpl: 0 },
    ]
  }
};

const getOverview = async (req, res) => {
  const period = req.query.period || '30d';
  const bi = biByPeriod[period] || biByPeriod['30d'];
  res.json({
    inventory,
    reservas,
    pipeline,
    campanhas,
    materiais,
    bi,
    period,
    msg: 'Construtora overview carregado'
  });
};

const getEstoque = async (_req, res) => {
  try {
    // Tenta buscar unidades reais do banco
    let unidades = await Unidade.find()
      .populate('empreendimento', 'name city')
      .sort({ createdAt: -1 });

    // Se não houver unidades, usa dados mock para teste
    if (unidades.length === 0) {
      // DEBUG: Nenhuma unidade no banco - usando dados mock
      unidades = inventory;
    } else {
      // Formata os dados do banco para compatibilidade com frontend
      unidades = unidades.map(u => ({
        id: u._id.toString(),
        unidade: u.unitNumber,
        tipologia: u.tipologia || 'Não informado',
        preco: u.price,
        status: u.status.toLowerCase() === 'disponível' ? 'disponivel' : 
                u.status.toLowerCase() === 'reservada' ? 'reservado' : 
                u.status.toLowerCase() === 'vendida' ? 'vendido' : 'disponivel',
        vista: u.vista || 'Sem vista',
        andar: u.andar || 0,
        torre: u.torre || 'A',
        empreendimento: u.empreendimento?.name || 'Sem nome'
      }));
    }

    res.json({ inventory: unidades, msg: 'Estoque vivo retornado' });
  } catch (err) {
    console.error('Erro ao buscar estoque:', err);
    res.json({ inventory, msg: 'Estoque vivo retornado (dados mock)' });
  }
};

const getReservas = async (_req, res) => {
  res.json({ reservas, msg: 'Reservas e dossiês' });
};

const createReserva = async (req, res) => {
  const { unidade, cliente, documentos, status } = req.body;
  const id = randomUUID();
  const nova = {
    id,
    unidade,
    cliente,
    documentos: documentos || 'Pendente',
    status: status || 'Reservado',
    expira: '12h'
  };
  reservas = [nova, ...reservas];
  // Atualiza estoque
  inventory = inventory.map((u) => u.unidade === unidade ? { ...u, status: 'reservado' } : u);
  res.status(201).json({ reserva: nova, msg: 'Reserva criada' });
};

const updatePipeline = async (req, res) => {
  const { stages, campanhas: novasCampanhas } = req.body;
  if (Array.isArray(stages) && stages.length) {
    pipeline = stages;
  }
  if (Array.isArray(novasCampanhas) && novasCampanhas.length) {
    campanhas = novasCampanhas;
  }
  res.json({ pipeline, campanhas, msg: 'Pipeline/Campanhas atualizados' });
};

const getPipeline = async (_req, res) => {
  res.json({ pipeline, campanhas, msg: 'Pipeline carregado' });
};

const getBI = async (req, res) => {
  const period = req.query.period || '30d';
  const bi = biByPeriod[period] || biByPeriod['30d'];
  res.json({ bi, period, msg: 'BI carregado' });
};

const getMateriais = async (_req, res) => {
  res.json({ materiais, msg: 'Materiais disponíveis' });
};

const uploadMaterial = async (req, res) => {
  const { tipo, nome, tamanho } = req.body;
  const novo = { id: randomUUID(), tipo: tipo || 'Arquivo', nome: nome || 'Material', versao: 'v1', tamanho: tamanho || '1MB' };
  materiais = [novo, ...materiais];
  res.status(201).json({ material: novo, msg: 'Material recebido (stub)' });
};

const runSimulador = async (req, res) => {
  const { entrada = 0, subsidio = 0, programa = 'MCMV/CVA', valorUnidade = 300000, prazo = 360 } = req.body;
  const valorFinanciado = Math.max(valorUnidade - (Number(entrada) + Number(subsidio)), 100000);
  const jurosMes = 0.008; // 0.8% a.m. stub
  const parcela = (valorFinanciado * jurosMes * Math.pow(1 + jurosMes, prazo)) / (Math.pow(1 + jurosMes, prazo) - 1);
  const recomendacao = programa;
  res.json({
    simulacao: {
      programa: recomendacao,
      parcela: Math.round(parcela),
      valorFinanciado,
      entradaConsiderada: Number(entrada),
      subsidioConsiderado: Number(subsidio),
      prazo,
    },
    msg: 'Simulação gerada'
  });
};

const gerarProposta = async (req, res) => {
  const { unidade, cliente, simulacao } = req.body;
  const link = `https://example.com/propostas/${randomUUID()}.pdf`;
  res.json({ link, unidade, cliente, simulacao, msg: 'Proposta gerada (stub)' });
};

const webhookReserva = async (req, res) => {
  // Apenas log de recebimento
  res.json({ received: true, payload: req.body || {}, msg: 'Webhook de reserva recebido' });
};

module.exports = {
  getOverview,
  getEstoque,
  getReservas,
  createReserva,
  updatePipeline,
  getPipeline,
  getBI,
  getMateriais,
  uploadMaterial,
  runSimulador,
  gerarProposta,
  webhookReserva,
};
