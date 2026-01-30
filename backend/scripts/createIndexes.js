/**
 * Script para criar índices MongoDB
 * Melhora significativamente a performance de queries
 * 
 * Execução:
 * node backend/scripts/createIndexes.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

// Importar models
const Client = require('../models/client');
const Property = require('../models/property');
const User = require('../models/user');
const Banner = require('../models/Banner');
const MarketAnalysis = require('../models/MarketAnalysis');
const Team = require('../models/Team');
const Unidade = require('../models/Unidade');

const MONGO_URI = process.env.MONGO_URI;

async function createIndexes() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✓ Conectado ao MongoDB');

    // Client indexes
    await Client.collection.createIndex({ broker: 1 });
    await Client.collection.createIndex({ status: 1 });
    await Client.collection.createIndex({ broker: 1, status: 1 });
    console.log('✓ Índices criados em Client');

    // Property indexes
    await Property.collection.createIndex({ broker: 1 });
    await Property.collection.createIndex({ propertyType: 1 });
    await Property.collection.createIndex({ broker: 1, propertyType: 1 });
    console.log('✓ Índices criados em Property');

    // User indexes
    await User.collection.createIndex({ email: 1 }, { unique: true });
    await User.collection.createIndex({ teamId: 1 });
    await User.collection.createIndex({ role: 1 });
    console.log('✓ Índices criados em User');

    // Banner indexes
    await Banner.collection.createIndex({ priority: -1, rotationOrder: 1 });
    await Banner.collection.createIndex({ targetPlan: 1 });
    await Banner.collection.createIndex({ targetUserType: 1 });
    await Banner.collection.createIndex({ isActive: 1 });
    console.log('✓ Índices criados em Banner');

    // MarketAnalysis indexes
    await MarketAnalysis.collection.createIndex({ region: 1 });
    await MarketAnalysis.collection.createIndex({ propertyId: 1 });
    await MarketAnalysis.collection.createIndex({ createdAt: -1 });
    console.log('✓ Índices criados em MarketAnalysis');

    // Team indexes
    await Team.collection.createIndex({ leader: 1 });
    await Team.collection.createIndex({ 'members.userId': 1 });
    console.log('✓ Índices criados em Team');

    // Unidade indexes
    await Unidade.collection.createIndex({ empreendimento: 1 });
    await Unidade.collection.createIndex({ status: 1 });
    await Unidade.collection.createIndex({ empreendimento: 1, status: 1 });
    console.log('✓ Índices criados em Unidade');

    console.log('\n✅ Todos os índices foram criados com sucesso!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao criar índices:', error);
    process.exit(1);
  }
}

createIndexes();
