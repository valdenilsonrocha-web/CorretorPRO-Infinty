const Banner = require('../models/Banner');

/**
 * 📢 Banner Controller - Gerenciar banners de anunciantes
 */
const bannerController = {
  /**
   * Listar banners ativos (para usuários)
   * GET /api/banners?position=carousel&status=active
   */
  listBanners: async (req, res) => {
    try {
      const { position, status = 'active', limit = 10, page = 1, userPlan, userType } = req.query;
      
      // Construir filtro
      const filter = { status };
      
      if (position) {
        filter.position = position;
      }

      // Filtrar por datas válidas
      const now = new Date();
      filter.startDate = { $lte: now };
      filter.endDate = { $gte: now };

      // Filtrar por plano do usuário
      if (userPlan) {
        filter.targetPlan = userPlan;
      }

      // Filtrar por tipo de usuário
      if (userType) {
        filter.targetUserType = userType;
      }

      // Query
      const skip = (page - 1) * limit;
      const banners = await Banner.find(filter)
        .sort({ priority: -1, rotationOrder: 1 })
        .limit(parseInt(limit))
        .skip(skip);

      const total = await Banner.countDocuments(filter);

      return res.status(200).json({
        msg: 'Banners listados',
        data: banners,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit),
        },
      });
    } catch (err) {
      console.error('Erro ao listar banners:', err);
      return res.status(500).json({
        error: 'Erro ao listar banners',
        details: err.message,
      });
    }
  },

  /**
   * Obter detalhes de um banner
   * GET /api/banners/:bannerId
   */
  getBanner: async (req, res) => {
    try {
      const { bannerId } = req.params;

      const banner = await Banner.findById(bannerId);

      if (!banner) {
        return res.status(404).json({
          error: 'Banner não encontrado',
        });
      }

      return res.status(200).json({
        data: banner,
      });
    } catch (err) {
      console.error('Erro ao buscar banner:', err);
      return res.status(500).json({
        error: 'Erro ao buscar banner',
        details: err.message,
      });
    }
  },

  /**
   * Criar novo banner (Admin)
   * POST /api/banners/admin/create
   */
  createBanner: async (req, res) => {
    try {
      const {
        title,
        subtitle,
        description,
        category,
        advertiser,
        logoUrl,
        imageUrl,
        backgroundColor,
        accentColor,
        ctaText,
        ctaUrl,
        badge,
        position,
        startDate,
        endDate,
        targetPlan,
        targetUserType,
        priority,
      } = req.body;

      // Validar campos obrigatórios
      if (!title || !logoUrl || !imageUrl || !ctaUrl || !position || !startDate || !endDate) {
        return res.status(400).json({
          error: 'Campos obrigatórios: title, logoUrl, imageUrl, ctaUrl, position, startDate, endDate',
        });
      }

      // Validar datas
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (start >= end) {
        return res.status(400).json({
          error: 'Data de início deve ser anterior à data de término',
        });
      }

      // Criar banner
      const banner = new Banner({
        title,
        subtitle,
        description,
        category,
        advertiser,
        logoUrl,
        imageUrl,
        backgroundColor,
        accentColor,
        ctaText,
        ctaUrl,
        badge,
        position,
        targetPlan: targetPlan || ['gratuito', 'pro', 'infinity', 'team', 'construtora', 'enterprise'],
        targetUserType: targetUserType || ['corretor', 'gerente', 'admin', 'construtor', 'financista'],
        startDate: start,
        endDate: end,
        priority: priority || 0,
        status: 'draft',
        createdBy: req.userId, // Requer auth middleware
      });

      await banner.save();

      return res.status(201).json({
        msg: 'Banner criado com sucesso',
        data: banner,
      });
    } catch (err) {
      console.error('Erro ao criar banner:', err);
      return res.status(500).json({
        error: 'Erro ao criar banner',
        details: err.message,
      });
    }
  },

  /**
   * Atualizar banner (Admin)
   * PUT /api/banners/admin/:bannerId
   */
  updateBanner: async (req, res) => {
    try {
      const { bannerId } = req.params;
      const updates = req.body;

      // Validar datas se forem atualizadas
      if (updates.startDate && updates.endDate) {
        const start = new Date(updates.startDate);
        const end = new Date(updates.endDate);
        if (start >= end) {
          return res.status(400).json({
            error: 'Data de início deve ser anterior à data de término',
          });
        }
      }

      const banner = await Banner.findByIdAndUpdate(
        bannerId,
        { ...updates, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      if (!banner) {
        return res.status(404).json({
          error: 'Banner não encontrado',
        });
      }

      return res.status(200).json({
        msg: 'Banner atualizado',
        data: banner,
      });
    } catch (err) {
      console.error('Erro ao atualizar banner:', err);
      return res.status(500).json({
        error: 'Erro ao atualizar banner',
        details: err.message,
      });
    }
  },

  /**
   * Ativar banner
   * PATCH /api/banners/admin/:bannerId/activate
   */
  activateBanner: async (req, res) => {
    try {
      const { bannerId } = req.params;

      const banner = await Banner.findByIdAndUpdate(
        bannerId,
        { status: 'active', approvedBy: req.userId },
        { new: true }
      );

      if (!banner) {
        return res.status(404).json({
          error: 'Banner não encontrado',
        });
      }

      return res.status(200).json({
        msg: 'Banner ativado',
        data: banner,
      });
    } catch (err) {
      console.error('Erro ao ativar banner:', err);
      return res.status(500).json({
        error: 'Erro ao ativar banner',
        details: err.message,
      });
    }
  },

  /**
   * Pausar banner
   * PATCH /api/banners/admin/:bannerId/pause
   */
  pauseBanner: async (req, res) => {
    try {
      const { bannerId } = req.params;

      const banner = await Banner.findByIdAndUpdate(
        bannerId,
        { status: 'paused' },
        { new: true }
      );

      if (!banner) {
        return res.status(404).json({
          error: 'Banner não encontrado',
        });
      }

      return res.status(200).json({
        msg: 'Banner pausado',
        data: banner,
      });
    } catch (err) {
      console.error('Erro ao pausar banner:', err);
      return res.status(500).json({
        error: 'Erro ao pausar banner',
        details: err.message,
      });
    }
  },

  /**
   * Deletar banner (Admin)
   * DELETE /api/banners/admin/:bannerId
   */
  deleteBanner: async (req, res) => {
    try {
      const { bannerId } = req.params;

      await Banner.findByIdAndDelete(bannerId);

      return res.status(200).json({
        msg: 'Banner deletado',
      });
    } catch (err) {
      console.error('Erro ao deletar banner:', err);
      return res.status(500).json({
        error: 'Erro ao deletar banner',
        details: err.message,
      });
    }
  },

  /**
   * Registrar visualização de banner
   * POST /api/banners/:bannerId/view
   */
  recordView: async (req, res) => {
    try {
      const { bannerId } = req.params;
      const userId = req.userId || 'anonymous';

      const banner = await Banner.recordView(bannerId, userId);

      return res.status(200).json({
        msg: 'Visualização registrada',
        data: banner,
      });
    } catch (err) {
      console.error('Erro ao registrar visualização:', err);
      return res.status(500).json({
        error: 'Erro ao registrar visualização',
        details: err.message,
      });
    }
  },

  /**
   * Registrar clique em banner
   * POST /api/banners/:bannerId/click
   */
  recordClick: async (req, res) => {
    try {
      const { bannerId } = req.params;
      const userId = req.userId || 'anonymous';

      const banner = await Banner.recordClick(bannerId, userId);

      return res.status(200).json({
        msg: 'Clique registrado',
        data: banner,
      });
    } catch (err) {
      console.error('Erro ao registrar clique:', err);
      return res.status(500).json({
        error: 'Erro ao registrar clique',
        details: err.message,
      });
    }
  },

  /**
   * Obter estatísticas de banners
   * GET /api/banners/admin/stats
   */
  getBannerStats: async (req, res) => {
    try {
      const { position, category, startDate, endDate } = req.query;

      const filter = {};
      if (position) filter.position = position;
      if (category) filter.category = category;
      if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) filter.createdAt.$gte = new Date(startDate);
        if (endDate) filter.createdAt.$lte = new Date(endDate);
      }

      const banners = await Banner.find(filter);

      const stats = {
        totalBanners: banners.length,
        totalViews: banners.reduce((sum, b) => sum + b.views, 0),
        totalClicks: banners.reduce((sum, b) => sum + b.clicks, 0),
        averageCTR: banners.length > 0
          ? (banners.reduce((sum, b) => sum + b.ctr, 0) / banners.length).toFixed(2)
          : 0,
        byPosition: {},
        byCategory: {},
        topBanners: banners.sort((a, b) => b.clicks - a.clicks).slice(0, 5),
      };

      // Agrupar por posição
      banners.forEach((banner) => {
        if (!stats.byPosition[banner.position]) {
          stats.byPosition[banner.position] = { count: 0, views: 0, clicks: 0 };
        }
        stats.byPosition[banner.position].count += 1;
        stats.byPosition[banner.position].views += banner.views;
        stats.byPosition[banner.position].clicks += banner.clicks;
      });

      // Agrupar por categoria
      banners.forEach((banner) => {
        if (!stats.byCategory[banner.category]) {
          stats.byCategory[banner.category] = { count: 0, views: 0, clicks: 0 };
        }
        stats.byCategory[banner.category].count += 1;
        stats.byCategory[banner.category].views += banner.views;
        stats.byCategory[banner.category].clicks += banner.clicks;
      });

      return res.status(200).json({
        data: stats,
      });
    } catch (err) {
      console.error('Erro ao obter estatísticas:', err);
      return res.status(500).json({
        error: 'Erro ao obter estatísticas',
        details: err.message,
      });
    }
  },
};

module.exports = bannerController;
