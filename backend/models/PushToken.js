const mongoose = require('mongoose');

const PushTokenSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  platform: { type: String, enum: ['android', 'ios', 'web', 'unknown'], default: 'unknown' },
  deviceId: { type: String },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastActiveAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.models.PushToken || mongoose.model('PushToken', PushTokenSchema);