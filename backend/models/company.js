const mongoose = require('mongoose');

const CompanySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  phone: { type: String },
  address: { type: String },
  city: { type: String },
  state: { type: String },
  zipCode: { type: String },
  logo: String,
  website: String,
  plan: {
    type: String,
    enum: ['startup', 'professional', 'enterprise'],
    default: 'startup'
  },
  maxBrokers: { type: Number, default: 5 },
  subscriptionStatus: { type: String, default: 'active' },
  stripeCustomerId: String,
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

module.exports = mongoose.model('Company', CompanySchema);
