const mongoose = require('mongoose');

const EmpreendimentoSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  deliveryDate: { type: Date },
  totalUnits: { type: Number, default: 0 },
  soldUnits: { type: Number, default: 0 },
  
  // Endereço
  cep: { type: String, required: true },
  address: { type: String, required: true },
  numero: { type: String },
  complemento: { type: String },
  bairro: { type: String },
  city: { type: String, required: true },
  estado: { type: String, required: true },
  
  // Imagens e mídia
  images: [String],
  
  // Auditoria
  construtora: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Empreendimento', EmpreendimentoSchema);