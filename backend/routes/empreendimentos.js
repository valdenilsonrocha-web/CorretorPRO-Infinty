const express = require('express');
const router = express.Router();
const Empreendimento = require('../models/Empreendimento');

// GET - Listar todos os empreendimentos
router.get('/', async (req, res) => {
  try {
    const empreendimentos = await Empreendimento.find().sort({ createdAt: -1 });
    res.json({ 
      empreendimentos, 
      msg: 'Empreendimentos listados com sucesso' 
    });
  } catch (err) {
    console.error('Erro ao listar empreendimentos:', err);
    res.status(500).json({ error: 'Erro ao listar empreendimentos' });
  }
});

// GET - Buscar empreendimento por ID
router.get('/:id', async (req, res) => {
  try {
    const empreendimento = await Empreendimento.findById(req.params.id);
    if (!empreendimento) {
      return res.status(404).json({ error: 'Empreendimento não encontrado' });
    }
    res.json({ 
      empreendimento, 
      msg: 'Empreendimento encontrado' 
    });
  } catch (err) {
    console.error('Erro ao buscar empreendimento:', err);
    res.status(500).json({ error: 'Erro ao buscar empreendimento' });
  }
});

// POST - Criar novo empreendimento
router.post('/', async (req, res) => {
  try {
    const {
      name,
      description,
      deliveryDate,
      totalUnits,
      cep,
      address,
      numero,
      complemento,
      bairro,
      city,
      estado
    } = req.body;

    console.log('Recebido:', req.body);

    // Validação básica
    if (!name || !cep || !address || !city || !estado) {
      const missingFields = [];
      if (!name) missingFields.push('Nome');
      if (!cep) missingFields.push('CEP');
      if (!address) missingFields.push('Endereço');
      if (!city) missingFields.push('Cidade');
      if (!estado) missingFields.push('Estado');
      
      return res.status(400).json({ 
        error: `Campos obrigatórios faltando: ${missingFields.join(', ')}` 
      });
    }

    // Validar formato do CEP (8 dígitos)
    const cepFormatted = cep.toString().replace(/\D/g, '');
    if (cepFormatted.length !== 8) {
      return res.status(400).json({ 
        error: `CEP inválido. Deve conter 8 dígitos. Recebido: ${cepFormatted}` 
      });
    }

    const empreendimento = new Empreendimento({
      name: name.trim(),
      description: description ? description.trim() : '',
      deliveryDate: deliveryDate ? new Date(deliveryDate) : null,
      totalUnits: parseInt(totalUnits) || 0,
      soldUnits: 0,
      cep: cepFormatted,
      address: address.trim(),
      numero: numero ? numero.trim() : '',
      complemento: complemento ? complemento.trim() : '',
      bairro: bairro ? bairro.trim() : '',
      city: city.trim(),
      estado: estado.trim(),
      images: []
    });

    console.log('Salvando:', empreendimento);
    await empreendimento.save();

    res.status(201).json({
      empreendimento,
      msg: 'Empreendimento cadastrado com sucesso'
    });
  } catch (err) {
    console.error('Erro ao criar empreendimento:', err);
    res.status(500).json({ 
      error: 'Erro ao criar empreendimento: ' + err.message,
      details: err.errors ? Object.keys(err.errors) : null
    });
  }
});

// PUT - Atualizar empreendimento
router.put('/:id', async (req, res) => {
  try {
    const empreendimento = await Empreendimento.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!empreendimento) {
      return res.status(404).json({ error: 'Empreendimento não encontrado' });
    }

    res.json({
      empreendimento,
      msg: 'Empreendimento atualizado com sucesso'
    });
  } catch (err) {
    console.error('Erro ao atualizar empreendimento:', err);
    res.status(500).json({ error: 'Erro ao atualizar empreendimento' });
  }
});

// DELETE - Deletar empreendimento
router.delete('/:id', async (req, res) => {
  try {
    const empreendimento = await Empreendimento.findByIdAndDelete(req.params.id);

    if (!empreendimento) {
      return res.status(404).json({ error: 'Empreendimento não encontrado' });
    }

    res.json({
      msg: 'Empreendimento deletado com sucesso'
    });
  } catch (err) {
    console.error('Erro ao deletar empreendimento:', err);
    res.status(500).json({ error: 'Erro ao deletar empreendimento' });
  }
});

module.exports = router;
