const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  // Identificação do Relatório
  title: { type: String, required: true },
  type: {
    type: String,
    enum: ['cliente', 'gerente', 'construtora', 'executivo', 'analise_propriedade', 'performance_vendas', 'lead_scoring', 'custom'],
    required: true
  },
  
  // Dados de Origem
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Corretor que gerou
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' }, // Se houver
  
  // Destinatários
  recipients: [{
    email: { type: String, required: true },
    name: String,
    role: { type: String, enum: ['cliente', 'gerente', 'construtor', 'admin'], required: true },
    language: { type: String, default: 'pt-BR' } // Para tradução futura
  }],
  
  // Conteúdo do Relatório
  sections: [{
    title: String,
    type: {
      type: String,
      enum: ['resumo_executivo', 'analise_propriedade', 'analise_mercado', 'dados_cliente', 'recomendacoes', 'financeiro', 'cronograma', 'metricas_performance', 'historico_contato', 'proximos_passos', 'custom']
    },
    content: mongoose.Schema.Types.Mixed, // Dados estruturados da seção
    order: Number
  }],
  
  // Métricas e Dados Inclusos
  metrics: {
    propertyQualityScore: Number,
    leadScore: Number,
    marketingScore: Number,
    marketAnalysis: mongoose.Schema.Types.Mixed,
    salesMetrics: mongoose.Schema.Types.Mixed,
    performanceIndicators: mongoose.Schema.Types.Mixed
  },
  
  // Anexos e Imagens
  attachments: [{
    type: { type: String, enum: ['imagem', 'documento', 'grafico', 'tabela'] },
    url: String,
    description: String,
    section: String // Qual seção pertence
  }],
  
  // Configurações de Saída
  format: {
    type: String,
    enum: ['pdf', 'docx', 'html', 'excel', 'email_body'],
    default: 'pdf'
  },
  language: { type: String, default: 'pt-BR' },
  template: {
    name: String,
    theme: { type: String, enum: ['profissional', 'moderno', 'minimalista', 'corporativo'], default: 'profissional' },
    logo: String,
    colors: { primary: String, secondary: String }
  },
  
  // Status
  status: {
    type: String,
    enum: ['rascunho', 'pronto', 'enviado', 'visualizado', 'arquivado'],
    default: 'rascunho'
  },
  
  // Rastreamento
  sentAt: Date,
  viewedAt: [{ date: Date, email: String }], // Quem e quando visualizou
  downloadedAt: [{ date: Date, email: String }],
  
  // Metadados
  generatedBy: { type: String, default: 'AI' }, // 'manual' ou 'AI'
  aiModel: String, // Qual modelo de IA gerou (para tracking)
  confidence: Number, // 0-1
  regenerateCount: { type: Number, default: 0 },
  
  // Customizações
  customNotes: String, // Notas personalizadas adicionadas manualmente
  customizations: mongoose.Schema.Types.Mixed, // Customizações aplicadas
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  expiresAt: Date // Relatórios podem expirar
}, { timestamps: true });

// Índices para busca rápida
ReportSchema.index({ userId: 1, createdAt: -1 });
ReportSchema.index({ type: 1, status: 1 });
ReportSchema.index({ propertyId: 1 });
ReportSchema.index({ clientId: 1 });
ReportSchema.index({ 'recipients.email': 1 });
ReportSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

// Virtuals para informações rápidas
ReportSchema.virtual('recipientCount').get(function() {
  return this.recipients ? this.recipients.length : 0;
});

ReportSchema.virtual('sectionCount').get(function() {
  return this.sections ? this.sections.length : 0;
});

module.exports = mongoose.model('Report', ReportSchema);
