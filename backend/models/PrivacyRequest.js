const mongoose = require('mongoose');

const PrivacyRequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['access', 'portability', 'erasure', 'correction', 'restriction', 'marketingOptOut', 'consent', 'other'], required: true },
  details: { type: Object },
  status: { type: String, enum: ['open', 'in_progress', 'done', 'rejected'], default: 'open' },
  respondedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.models.PrivacyRequest || mongoose.model('PrivacyRequest', PrivacyRequestSchema);
