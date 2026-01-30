const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema({
  // Identificacao
  name: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  document: { type: String, trim: true },
  leadSource: { type: String, trim: true },

  // Status e scoring
  status: {
    type: String,
    enum: ['Novo', 'Qualificação', 'Visita', 'Proposta', 'Ganho', 'Perdido'],
    default: 'Novo'
  },
  leadScore: { type: Number, default: 0 },
  churnRisk: { type: Number, default: 0 },

  // Perfil pessoal e profissional
  profile: {
    age: Number,
    maritalStatus: String,
    occupation: String,
    company: String,
    incomeRange: String,
    workModel: { type: String, enum: ['presencial', 'hibrido', 'remoto'], default: 'hibrido' }
  },

  // Familia e dependentes
  family: {
    spouseName: String,
    dependents: Number,
    childrenAges: [Number],
    pets: [{ type: String }],
    accessibilityNeeds: String,
    schoolingPriority: { type: String },
    elderlyCare: { type: Boolean, default: false }
  },

  // Financas
  financial: {
    minPrice: Number,
    maxPrice: Number,
    downPayment: Number,
    financing: {
      intends: { type: Boolean, default: true },
      bankPreference: String,
      approvalStage: { type: String, enum: ['nao_iniciado', 'em_andamento', 'aprovado', 'reprovado'], default: 'nao_iniciado' }
    },
    investmentHorizonMonths: Number,
    rentalYieldTarget: Number
  },

  // Preferencias de imovel
  preferences: {
    purpose: { type: String, enum: ['morar', 'investir', 'alugar', 'misto'], default: 'morar' },
    propertyTypes: [String],
    bedrooms: Number,
    suites: Number,
    parkingSpots: Number,
    areaMin: Number,
    areaMax: Number,
    neighborhoods: [String],
    mustHaveAmenities: [String],
    niceToHaveAmenities: [String],
    petFriendly: { type: Boolean, default: true },
    noiseTolerance: { type: String },
    sunlightPreference: { type: String },
    floorPreference: { type: String },
    viewPreference: { type: String },
    mobility: { type: String },
    commute: [{ place: String, maxTimeMinutes: Number }]
  },

  // Estilo de vida e interesses
  lifestyle: {
    hobbies: [String],
    sports: [String],
    dining: [String],
    culture: [String],
    outdoor: [String]
  },

  // Comunicacao e consentimento
  communication: {
    preferredChannels: [String],
    bestTime: String,
    notes: String
  },
  alerts: {
    enabled: { type: Boolean, default: true },
    frequency: { type: String, enum: ['imediato', 'diario', 'semanal'], default: 'imediato' },
    maxPerDay: { type: Number, default: 5 },
    channels: [String],
    keywords: [String]
  },

  // Operacional
  broker: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastContactDate: { type: Date, default: Date.now },
  tags: [String],
  notes: String
}, { timestamps: true });

module.exports = mongoose.model('Client', ClientSchema);