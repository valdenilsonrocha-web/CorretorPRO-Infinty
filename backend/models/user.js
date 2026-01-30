const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  cpf: { type: String, unique: true, sparse: true },
  phone: { type: String },
  address: { type: String },
  city: { type: String },
  state: { type: String },
  zipCode: { type: String },
  companyName: { type: String },
  role: {
    type: String,
    enum: ['corretor', 'gerente', 'admin'],
    default: 'corretor'
  },
  plan: {
    type: String,
    enum: ['pro', 'infinity', 'team', 'construtora', 'enterprise'],
    default: 'pro' // 'pro' = Plano Básico GRATUITO
  },
  subscriptionStatus: { type: String, default: 'active' }, // 'active', 'trial', 'canceled'
  subscriptionPrice: { type: Number, default: 0 }, // R$ 0 para plano básico
  stripeCustomerId: { type: String },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  // Campos de gestão de equipe
  isTeamLeader: { type: Boolean, default: false },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  teamRole: {
    type: String,
    enum: ['leader', 'member', 'none'],
    default: 'none'
  },
  // LGPD / consentimento
  privacy: {
    policyVersion: { type: String },
    termsVersion: { type: String },
    acceptedAt: { type: Date },
    source: { type: String },
    ip: { type: String },
    preferences: {
      necessary: { type: Boolean, default: true },
      analytics: { type: Boolean, default: false },
      marketing: { type: Boolean, default: false }
    },
    marketingOptOutAt: { type: Date },
    deletionRequestedAt: { type: Date }
  }
}, { timestamps: true });

// Criptografar senha antes de salvar
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Método para comparar senhas
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);
