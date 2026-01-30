const mongoose = require('mongoose');

const TeamEventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  date: { type: Date, required: true },
  time: { type: String },
  type: {
    type: String,
    enum: ['meeting', 'visit', 'training', 'deadline', 'other'],
    default: 'meeting'
  },
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  location: { type: String },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled'],
    default: 'pending'
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

const TeamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  leader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    joinedAt: { type: Date, default: Date.now },
    role: {
      type: String,
      enum: ['leader', 'co-leader', 'member'],
      default: 'member'
    }
  }],
  events: [TeamEventSchema],
  // Métricas da equipe
  metrics: {
    totalSales: { type: Number, default: 0 },
    totalLeads: { type: Number, default: 0 },
    totalProperties: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now }
  },
  settings: {
    allowMembersCreateEvents: { type: Boolean, default: false },
    requireEventApproval: { type: Boolean, default: false },
    shareCalendar: { type: Boolean, default: true },
    shareLeads: { type: Boolean, default: false }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Método para adicionar membro
TeamSchema.methods.addMember = function(userId, role = 'member') {
  const exists = this.members.find(m => m.userId.toString() === userId.toString());
  if (!exists) {
    this.members.push({ userId, role, joinedAt: new Date() });
  }
  return this.save();
};

// Método para remover membro
TeamSchema.methods.removeMember = function(userId) {
  this.members = this.members.filter(m => m.userId.toString() !== userId.toString());
  return this.save();
};

// Método para adicionar evento
TeamSchema.methods.addEvent = function(eventData) {
  this.events.push(eventData);
  return this.save();
};

// Método para atualizar métricas
TeamSchema.methods.updateMetrics = function(metricsData) {
  this.metrics = { ...this.metrics, ...metricsData, lastUpdated: new Date() };
  return this.save();
};

module.exports = mongoose.models.Team || mongoose.model('Team', TeamSchema);
