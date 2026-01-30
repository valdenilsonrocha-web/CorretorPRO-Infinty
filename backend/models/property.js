const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  bedrooms: { type: Number, required: true },
  bathrooms: { type: Number },
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String },
  propertyType: {
    type: String,
    enum: ['Apartamento', 'Casa', 'Comercial', 'Terreno', 'Outro'],
    default: 'Apartamento'
  },
  images: [String],
  // Análises detalhadas de imagens por IA
  imageAnalysis: {
    visual: {
      lighting: { type: String },
      quality: { type: String },
      colors: [String],
      cleanliness: String,
      spacePerception: String
    },
    environment: {
      roomType: String,
      flooring: {
        type: String,
        condition: String
      },
      walls: {
        condition: String,
        quality: String
      },
      ceiling: { type: String }
    },
    construction: {
      wallCondition: String,
      doors: { condition: String, type: String },
      windows: { condition: String, natural_light: String }
    },
    qualityScore: {
      overall: Number,
      visual: Number,
      construction: Number,
      functionality: Number,
      marketability: Number
    },
    strengths: [String],
    improvements: [String],
    commercialText: String,
    confidence: Number,
    analyzedAt: Date
  },
  // Recomendações comerciais da IA
  aiRecommendations: {
    marketingAngle: String,
    targetAudience: String,
    photoTips: [String],
    videoRecommended: Boolean,
    descriptionFocus: String,
    pricePoint: String
  },
  aiDescription: String,
  aiGeneratedAt: Date,
  broker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['Disponível', 'Vendido', 'Alugado', 'Pendente'],
    default: 'Disponível'
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.models.Property || mongoose.model('Property', PropertySchema);
