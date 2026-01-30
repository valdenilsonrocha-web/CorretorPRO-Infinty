// ⚠️ DEPRECATED: Este arquivo foi consolidado em construtoraController.js
// Manter apenas para compatibilidade com rotas antigas
// Remover após verificar que nenhuma rota aponta para este arquivo

const Empreendimento = require('../models/Empreendimento');
const Unidade = require('../models/Unidade');

/**
 * Obter espelho de vendas (DEPRECATED - ver construtoraController.js)
 */
const getMirror = async (req, res) => {
  try {
    const empreendimentoId = req.params.id;
    const unidades = await Unidade.find({ empreendimento: empreendimentoId })
      .select('unidade status vista andar torre preco'); // Select apenas campos necessários
    
    const total = Array.isArray(unidades) ? unidades.length : 0;
    const disponiveis = Array.isArray(unidades) ? unidades.filter(u => u && u.status === 'Disponível').length : 0;
    const vendidas = Array.isArray(unidades) ? unidades.filter(u => u && u.status === 'Vendida').length : 0;

    res.json({
      total,
      disponiveis,
      vendidas,
      unidades // Lista completa para desenhar o espelho
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar espelho de vendas' });
  }
};

module.exports = { getMirror };