const mongoose = require('mongoose');const ScenarioSchema = new mongoose.Schema({
title: { type: String, required: true },
description: { type: String, required: true },
difficulty: { type: String, enum: ['Iniciante', 'Intermediário', 'Avançado'] },
category: { type: String, enum: ['Negociação', 'Prospecção', 'Fechamento'] },
correctAnswer: { type: String }, // A resposta ideal esperada
tips: [String] // Dicas para ajudar o corretor
}, { timestamps: true });module.exports = mongoose.model('Scenario', ScenarioSchema);