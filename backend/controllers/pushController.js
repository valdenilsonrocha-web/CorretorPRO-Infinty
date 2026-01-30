const PushToken = require('../models/PushToken');

// Registra ou atualiza token de push para um usuário/dispositivo
const registerToken = async (req, res) => {
  try {
    const { token, platform = 'unknown', deviceId, userId } = req.body;

    if (!token) {
      return res.status(400).json({ msg: 'Token é obrigatório' });
    }

    const filter = { token };
    const update = {
      platform,
      deviceId,
      userId: userId || req.user?.userId,
      lastActiveAt: new Date()
    };

    const saved = await PushToken.findOneAndUpdate(filter, update, { new: true, upsert: true, setDefaultsOnInsert: true });
    return res.json({ token: saved.token, platform: saved.platform, userId: saved.userId });
  } catch (err) {
    console.error('Erro ao registrar token de push', err);
    return res.status(500).json({ msg: 'Erro interno ao registrar token' });
  }
};

module.exports = { registerToken };