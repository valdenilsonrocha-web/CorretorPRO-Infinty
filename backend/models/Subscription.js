const mongoose = require('mongoose');const SubscriptionSchema = new mongoose.Schema({
user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
stripeSubscriptionId: { type: String, required: true },
plan: { type: String, required: true }, // 'pro', 'team'
status: { type: String, required: true }, // 'active', 'past_due', 'canceled'
currentPeriodEnd: { type: Date, required: true },
}, { timestamps: true });module.exports = mongoose.model('Subscription', SubscriptionSchema);