const Client = require('../models/client');

const createClient = async (req, res) => {
  try {
    const { name, phone, broker } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ message: 'Nome e telefone são obrigatórios' });
    }

    const brokerId = req.user?.userId || req.user?._id || req.body.broker;

    const client = new Client({
      ...req.body,
      broker: brokerId || undefined,
      lastContactDate: req.body.lastContactDate || new Date()
    });

    await client.save();
    res.status(201).json(client);
  } catch (error) {
    console.error('Erro ao criar cliente:', error);
    res.status(500).json({ error: error.message });
  }
};

const getClients = async (req, res) => {
  try {
    const filter = req.user?.userId ? { broker: req.user.userId } : {};
    const { limit = 50, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const clients = await Client.find(filter)
      .select('-__v') // Excluir campo de versão
      .sort({ updatedAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .lean(); // Use lean() para melhor performance
    
    const total = await Client.countDocuments(filter);
    
    res.json({
      data: clients,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Erro ao listar clientes:', error);
    res.status(500).json({ error: error.message });
  }
};

const getClientById = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({ msg: 'Cliente não encontrado' });
    }
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateClient = async (req, res) => {
  try {
    let client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({ msg: 'Cliente não encontrado' });
    }

    client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(client);
  } catch (error) {
    console.error('Erro ao atualizar cliente:', error);
    res.status(500).json({ error: error.message });
  }
};

const deleteClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) {
      return res.status(404).json({ msg: 'Cliente não encontrado' });
    }
    res.json({ msg: 'Cliente deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar cliente:', error);
    res.status(500).json({ error: error.message });
  }
};

const importClients = async (req, res) => {
  try {
    const payload = Array.isArray(req.body) ? req.body : req.body.clients;
    if (!Array.isArray(payload) || payload.length === 0) {
      return res.status(400).json({ message: 'Envie um array de clientes' });
    }

    const brokerId = req.user?.userId || req.user?._id;
    const docs = payload
      .filter((c) => c && c.name && c.phone)
      .map((c) => ({
        ...c,
        broker: c.broker || brokerId,
        preferences: c.preferences || c.preference || {},
        alerts: c.alerts || {
          enabled: true,
          frequency: 'imediato',
          maxPerDay: 5,
          channels: ['whatsapp']
        }
      }));

    if (docs.length === 0) {
      return res.status(400).json({ message: 'Nenhum cliente válido (nome e telefone obrigatórios)' });
    }

    const result = await Client.insertMany(docs, { ordered: false });
    res.status(201).json({ message: 'Importação concluída', imported: result.length });
  } catch (error) {
    console.error('Erro ao importar clientes:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { createClient, getClients, getClientById, updateClient, deleteClient, importClients };
