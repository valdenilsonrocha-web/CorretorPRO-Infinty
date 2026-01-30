const User = require('../models/user');
const PrivacyRequest = require('../models/PrivacyRequest');

const allowedRequestTypes = ['access', 'portability', 'erasure', 'correction', 'restriction', 'marketingOptOut', 'consent', 'other'];

const updateConsents = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { policyVersion, termsVersion, preferences = {}, source } = req.body;

    const update = {
      'privacy.policyVersion': policyVersion,
      'privacy.termsVersion': termsVersion,
      'privacy.acceptedAt': new Date(),
      'privacy.source': source || 'app',
      'privacy.ip': req.ip,
      'privacy.preferences.necessary': true,
      'privacy.preferences.analytics': Boolean(preferences.analytics),
      'privacy.preferences.marketing': Boolean(preferences.marketing)
    };

    if (preferences.marketing === false) {
      update['privacy.marketingOptOutAt'] = new Date();
    }

    const user = await User.findByIdAndUpdate(userId, update, { new: true }).select('-password');
    if (!user) {
      return res.status(404).json({ msg: 'Usuário não encontrado' });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createRequest = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { type, details } = req.body;

    if (!allowedRequestTypes.includes(type)) {
      return res.status(400).json({ msg: 'Tipo de solicitação inválido' });
    }

    const request = await PrivacyRequest.create({
      userId,
      type,
      details,
      status: 'open'
    });

    if (type === 'marketingOptOut') {
      await User.findByIdAndUpdate(userId, {
        'privacy.preferences.marketing': false,
        'privacy.marketingOptOutAt': new Date()
      });
    }

    res.status(201).json({ request });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const listRequests = async (req, res) => {
  try {
    const userId = req.user.userId;
    const requests = await PrivacyRequest.find({ userId }).sort({ createdAt: -1 });
    res.json({ requests });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { updateConsents, createRequest, listRequests };
