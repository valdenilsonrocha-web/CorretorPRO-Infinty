const express = require('express');
const router = express.Router();
const Unidade = require('../models/Unidade');
const Empreendimento = require('../models/Empreendimento');

// GET - Listar todas as unidades
router.get('/', async (req, res) => {
  try {
    const unidades = await Unidade.find()
      .populate('empreendimento', 'name city')
      .sort({ createdAt: -1 });
    res.json({ 
      unidades, 
      msg: 'Unidades listadas com sucesso' 
    });
  } catch (err) {
    console.error('Erro ao listar unidades:', err);
    res.status(500).json({ error: 'Erro ao listar unidades: ' + err.message });
  }
});

// GET - Listar unidades por empreendimento
router.get('/empreendimento/:empreendimentoId', async (req, res) => {
  try {
    const unidades = await Unidade.find({ empreendimento: req.params.empreendimentoId })
      .sort({ unitNumber: 1 });
    
    if (unidades.length === 0) {
      return res.json({ 
        unidades: [], 
        msg: 'Nenhuma unidade cadastrada para este empreendimento' 
      });
    }

    res.json({ 
      unidades, 
      msg: `${unidades.length} unidade(s) encontrada(s)` 
    });
  } catch (err) {
    console.error('Erro ao listar unidades do empreendimento:', err);
    res.status(500).json({ error: 'Erro ao listar unidades: ' + err.message });
  }
});

// GET - Buscar unidade por ID
router.get('/:id', async (req, res) => {
  try {
    const unidade = await Unidade.findById(req.params.id)
      .populate('empreendimento');
    
    if (!unidade) {
      return res.status(404).json({ error: 'Unidade não encontrada' });
    }
    
    res.json({ 
      unidade, 
      msg: 'Unidade encontrada' 
    });
  } catch (err) {
    console.error('Erro ao buscar unidade:', err);
    res.status(500).json({ error: 'Erro ao buscar unidade: ' + err.message });
  }
});

// POST - Criar nova unidade
router.post('/', async (req, res) => {
  try {
    const {
      empreendimento,
      unitNumber,
      tipologia,
      price,
      area,
      status,
      vista,
      andar,
      torre,
      descricao
    } = req.body;

    // Validações
    if (!empreendimento || !unitNumber || !price) {
      return res.status(400).json({ 
        error: 'Empreendimento, número da unidade e preço são obrigatórios' 
      });
    }

    // Verificar se empreendimento existe
    const emp = await Empreendimento.findById(empreendimento);
    if (!emp) {
      return res.status(404).json({ 
        error: 'Empreendimento não encontrado' 
      });
    }

    const unidade = new Unidade({
      empreendimento,
      unitNumber,
      tipologia,
      price,
      area,
      status: status || 'Disponível',
      vista,
      andar,
      torre,
      descricao
    });

    await unidade.save();

    res.status(201).json({
      unidade,
      msg: 'Unidade cadastrada com sucesso'
    });
  } catch (err) {
    console.error('Erro ao criar unidade:', err);
    res.status(500).json({ 
      error: 'Erro ao criar unidade: ' + err.message
    });
  }
});

// POST - Criar múltiplas unidades em lote
router.post('/batch/:empreendimentoId', async (req, res) => {
  try {
    const { empreendimentoId } = req.params;
    const { unidades } = req.body;

    if (!Array.isArray(unidades) || unidades.length === 0) {
      return res.status(400).json({ 
        error: 'Envie um array de unidades' 
      });
    }

    // Verificar se empreendimento existe
    const emp = await Empreendimento.findById(empreendimentoId);
    if (!emp) {
      return res.status(404).json({ 
        error: 'Empreendimento não encontrado' 
      });
    }

    // Adicionar empreendimento a todas as unidades
    const unidadesComEmpreendimento = unidades.map(u => ({
      ...u,
      empreendimento: empreendimentoId
    }));

    const result = await Unidade.insertMany(unidadesComEmpreendimento);
    
    res.status(201).json({
      created: result.length,
      unidades: result,
      msg: `${result.length} unidade(s) criada(s) com sucesso`
    });
  } catch (err) {
    console.error('Erro ao criar unidades em lote:', err);
    res.status(500).json({ 
      error: 'Erro ao criar unidades: ' + err.message
    });
  }
});

// PUT - Atualizar unidade
router.put('/:id', async (req, res) => {
  try {
    const unidade = await Unidade.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!unidade) {
      return res.status(404).json({ error: 'Unidade não encontrada' });
    }

    res.json({
      unidade,
      msg: 'Unidade atualizada com sucesso'
    });
  } catch (err) {
    console.error('Erro ao atualizar unidade:', err);
    res.status(500).json({ 
      error: 'Erro ao atualizar unidade: ' + err.message 
    });
  }
});

// DELETE - Deletar unidade
router.delete('/:id', async (req, res) => {
  try {
    const unidade = await Unidade.findByIdAndDelete(req.params.id);

    if (!unidade) {
      return res.status(404).json({ error: 'Unidade não encontrada' });
    }

    res.json({ 
      msg: 'Unidade deletada com sucesso',
      unidade 
    });
  } catch (err) {
    console.error('Erro ao deletar unidade:', err);
    res.status(500).json({ 
      error: 'Erro ao deletar unidade: ' + err.message 
    });
  }
});

module.exports = router;
