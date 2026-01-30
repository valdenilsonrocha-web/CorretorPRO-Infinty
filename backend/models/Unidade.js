const mongoose = require('mongoose');

const UnidadeSchema = new mongoose.Schema({
  empreendimento: { type: mongoose.Schema.Types.ObjectId, ref: 'Empreendimento', required: true },
  unitNumber: { type: String, required: true }, // ex: "101", "1205B"
  tipologia: { type: String }, // ex: "2Q 65m²", "3Q 82m²"
  price: { type: Number, required: true },
  area: { type: Number },
  status: {
    type: String,
    enum: ['Disponível', 'Reservada', 'Vendida'],
    default: 'Disponível'
  },
  vista: { type: String }, // ex: "Parque", "Cidade", "Mar"
  andar: { type: Number },
  torre: { type: String }, // ex: "A", "B"
  floorPlanImage: { type: String }, // Planta baixa
  descricao: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Unidade', UnidadeSchema);