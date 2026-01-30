const mongoose = require('mongoose');

/**
 * 📢 Banner Schema - Sistema de Banners de Anunciantes
 * Suporta: Bancos, Financeiras, Empresas de Crédito e Financiamento
 */
const bannerSchema = new mongoose.Schema(
  {
    // Informações Básicas
    title: {
      type: String,
      required: true,
      maxlength: 100,
    },
    subtitle: {
      type: String,
      maxlength: 200,
    },
    description: {
      type: String,
      maxlength: 500,
    },

    // Categoria
    category: {
      type: String,
      enum: ['banco', 'financeira', 'credito', 'financiamento', 'seguro', 'investimento', 'outro'],
      default: 'outro',
    },

    // Anunciante
    advertiser: {
      name: {
        type: String,
        required: true,
      },
      website: String,
      email: String,
      phone: String,
      contactPerson: String,
    },

    // Imagens
    logoUrl: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    backgroundImageUrl: String,

    // Cores
    backgroundColor: {
      type: String,
      default: '#2D7FD1',
    },
    accentColor: {
      type: String,
      default: '#1e5aa8',
    },
    textColor: {
      type: String,
      default: '#ffffff',
    },

    // Call-to-Action
    ctaText: {
      type: String,
      default: 'Saiba Mais',
    },
    ctaUrl: {
      type: String,
      required: true,
    },

    // Badge (ex: "Promoção", "Novo")
    badge: {
      type: String,
      maxlength: 30,
    },

    // Posicionamento no App
    position: {
      type: String,
      enum: ['carousel', 'grid', 'sidebar', 'promocional', 'inline'],
      required: true,
    },

    // Segmentação
    targetPlan: {
      type: [String],
      enum: ['gratuito', 'pro', 'infinity', 'team', 'construtora', 'enterprise'],
      default: ['gratuito', 'pro', 'infinity', 'team', 'construtora', 'enterprise'],
    },
    targetUserType: {
      type: [String],
      enum: ['corretor', 'gerente', 'admin', 'construtor', 'financista'],
      default: ['corretor', 'gerente', 'admin', 'construtor', 'financista'],
    },

    // Direcionamento Geográfico
    targetRegions: {
      type: [String],
      default: [],
    },

    // Períodos
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },

    // Status
    status: {
      type: String,
      enum: ['draft', 'active', 'paused', 'expired'],
      default: 'draft',
    },

    // Estatísticas
    views: {
      type: Number,
      default: 0,
    },
    clicks: {
      type: Number,
      default: 0,
    },
    ctr: {
      type: Number,
      default: 0, // Click-Through Rate (clicks/views)
    },

    // Histórico de Visualizações
    viewHistory: [
      {
        userId: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Histórico de Cliques
    clickHistory: [
      {
        userId: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Configurações
    displayDuration: {
      type: Number,
      default: 5000, // em ms para rotação automática
    },
    rotationOrder: {
      type: Number,
      default: 0,
    },
    priority: {
      type: Number,
      default: 0,
    },
    displayLimit: {
      type: Number, // quantas vezes mostrar
      default: null,
    },
    displayCount: {
      type: Number,
      default: 0,
    },

    // Notas
    notes: String,

    // Gerenciamento
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Índices para queries frequentes
bannerSchema.index({ status: 1, position: 1 });
bannerSchema.index({ startDate: 1, endDate: 1 });
bannerSchema.index({ category: 1 });
bannerSchema.index({ advertiser: 1 });

// Middleware para calcular CTR
bannerSchema.pre('save', function (next) {
  if (this.views > 0) {
    this.ctr = (this.clicks / this.views) * 100;
  }
  next();
});

// Static method para contar views
bannerSchema.statics.recordView = async function (bannerId, userId) {
  return await this.findByIdAndUpdate(
    bannerId,
    {
      $inc: { views: 1 },
      $push: {
        viewHistory: {
          userId,
          timestamp: new Date(),
        },
      },
    },
    { new: true }
  );
};

// Static method para contar cliques
bannerSchema.statics.recordClick = async function (bannerId, userId) {
  return await this.findByIdAndUpdate(
    bannerId,
    {
      $inc: { clicks: 1, displayCount: 1 },
      $push: {
        clickHistory: {
          userId,
          timestamp: new Date(),
        },
      },
    },
    { new: true }
  );
};

// Static method para buscar banners ativos por posição
bannerSchema.statics.findActiveByPosition = async function (position, userPlan, userType) {
  const now = new Date();
  return await this.find({
    position,
    status: 'active',
    startDate: { $lte: now },
    endDate: { $gte: now },
    targetPlan: userPlan,
    targetUserType: userType,
  }).sort({ priority: -1, rotationOrder: 1 });
};

module.exports = mongoose.model('Banner', bannerSchema);
