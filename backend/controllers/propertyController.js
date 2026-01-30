const Property = require('../models/property');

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

module.exports = { createProperty, getProperties, getPropertyById, updateProperty, deleteProperty };
