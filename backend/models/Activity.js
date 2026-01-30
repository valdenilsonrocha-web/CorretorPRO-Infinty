const mongoose = require('mongoose');const ActivitySchema = new mongoose.Schema({
client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
type: {
type: String,
enum: ['email_sent', 'call_made', 'visit_scheduled', 'proposal_sent', 'proposal_viewed', 'note_added'],
required: true
},
description: { type: String },
performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
date: { type: Date, default: Date.now }
}, { timestamps: true });module.exports = mongoose.model('Activity', ActivitySchema);