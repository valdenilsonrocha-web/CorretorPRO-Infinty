const Property = require('../models/property');
const Client = require('../models/client');

const createProperty = async (req, res) => {
  try {
    if (!req.user || !req.user.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }
    
    const { title, description, price, bedrooms, bathrooms, address, city, state, zipCode, propertyType } = req.body;

    const property = new Property({
      title,
      description,
      price,
      bedrooms,
      bathrooms,
      address,
      city,
      state,
      zipCode,
      propertyType,
      broker: req.user.userId
    });

    await property.save();
    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getProperties = async (req, res) => {
  try {
    const filter = req.user?.userId ? { broker: req.user.userId } : {};
    const { limit = 50, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const properties = await Property.find(filter)
      .select('-__v')
      .limit(parseInt(limit))
      .skip(skip)
      .lean(); // Use lean() para melhor performance
    
    const total = await Property.countDocuments(filter);
    
    res.json({
      data: properties,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ msg: 'Imóvel não encontrado' });
    }
    res.json(property);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateProperty = async (req, res) => {
  try {
    let property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ msg: 'Imóvel não encontrado' });
    }

    property = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(property);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findByIdAndDelete(req.params.id);
    if (!property) {
      return res.status(404).json({ msg: 'Imóvel não encontrado' });
    }
    res.json({ msg: 'Imóvel deletado com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const scoreClientForProperty = (client, property) => {
  let score = 0;
  const reasons = [];

  const price = property.price;
  const minPrice = client?.financial?.minPrice;
  const maxPrice = client?.financial?.maxPrice;

  if (typeof price === 'number') {
    if (typeof minPrice === 'number' && typeof maxPrice === 'number') {
      if (price >= minPrice && price <= maxPrice) {
        score += 40;
        reasons.push('Preço dentro do orçamento');
      } else {
        const lower = minPrice * 0.9;
        const upper = maxPrice * 1.1;
        if (price >= lower && price <= upper) {
          score += 20;
          reasons.push('Preço próximo do orçamento');
        }
      }
    } else if (typeof maxPrice === 'number' && price <= maxPrice) {
      score += 30;
      reasons.push('Preço abaixo do máximo');
    } else if (typeof minPrice === 'number' && price >= minPrice) {
      score += 10;
      reasons.push('Preço acima do mínimo');
    }
  }

  const propertyType = String(property.propertyType || '').toLowerCase();
  const preferredTypes = (client?.preferences?.propertyTypes || [])
    .map((type) => String(type).toLowerCase());

  if (preferredTypes.length > 0 && preferredTypes.includes(propertyType)) {
    score += 15;
    reasons.push('Tipo de imóvel compatível');
  }

  const desiredBedrooms = client?.preferences?.bedrooms;
  if (typeof desiredBedrooms === 'number' && typeof property.bedrooms === 'number') {
    const diff = Math.abs(property.bedrooms - desiredBedrooms);
    if (diff === 0) {
      score += 10;
      reasons.push('Dormitórios compatíveis');
    } else if (diff === 1) {
      score += 6;
      reasons.push('Dormitórios próximos');
    } else if (diff === 2) {
      score += 3;
    }
  }

  const neighborhoods = (client?.preferences?.neighborhoods || [])
    .map((n) => String(n).toLowerCase());
  const locationText = `${property.address || ''} ${property.city || ''} ${property.state || ''}`.toLowerCase();
  if (neighborhoods.length > 0 && neighborhoods.some((n) => locationText.includes(n))) {
    score += 10;
    reasons.push('Localização compatível');
  }

  if (typeof client.leadScore === 'number' && client.leadScore > 0) {
    score += Math.min(10, Math.round(client.leadScore / 10));
    reasons.push('Lead score positivo');
  }

  if (['Qualificação', 'Visita', 'Proposta'].includes(client.status)) {
    score += 3;
  }

  return {
    clientId: client._id,
    name: client.name,
    email: client.email,
    phone: client.phone,
    status: client.status,
    leadScore: client.leadScore,
    score,
    reasons,
  };
};

const getPropertyMatches = async (req, res) => {
  try {
    const { id } = req.params;
    const limit = Math.min(parseInt(req.query.limit || '10', 10), 50);

    const property = await Property.findById(id).lean();
    if (!property) {
      return res.status(404).json({ msg: 'Imóvel não encontrado' });
    }

    const filter = req.user?.userId ? { broker: req.user.userId } : {};
    filter.status = { $nin: ['Ganho', 'Perdido'] };

    const clients = await Client.find(filter).lean();

    const matches = clients
      .map((client) => scoreClientForProperty(client, property))
      .filter((match) => match.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    res.json({
      propertyId: id,
      totalClients: clients.length,
      matches,
    });
  } catch (error) {
    console.error('Erro ao sugerir compradores:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { createProperty, getProperties, getPropertyById, updateProperty, deleteProperty, getPropertyMatches };
