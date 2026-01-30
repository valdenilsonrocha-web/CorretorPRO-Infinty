const User = require('../models/user');
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
  try {
    const { name, email, password, cpf, phone, address, city, state, zipCode, companyName, plan, role, privacy } = req.body;

    // Validar campos obrigatórios
    if (!name || !email || !password) {
      return res.status(400).json({ msg: 'Nome, email e senha são obrigatórios' });
    }

    // Verificar se usuário já existe
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: 'Usuário já existe' });
    }

    // Criar novo usuário com todos os campos
    const privacyPayload = privacy || {};

    user = new User({ 
      name, 
      email, 
      password, 
      cpf,
      phone,
      address,
      city,
      state,
      zipCode,
      companyName,
      plan: plan || 'pro',
      role: role || 'corretor',
      privacy: {
        policyVersion: privacyPayload.policyVersion,
        termsVersion: privacyPayload.termsVersion,
        acceptedAt: privacyPayload.acceptedAt,
        source: privacyPayload.source,
        ip: privacyPayload.ip,
        preferences: {
          necessary: true,
          analytics: Boolean(privacyPayload?.preferences?.analytics),
          marketing: Boolean(privacyPayload?.preferences?.marketing)
        }
      }
    });
    await user.save();

    // Gerar token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ 
      token, 
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email,
        plan: user.plan,
        cpf: user.cpf,
        phone: user.phone,
        privacy: user.privacy
      } 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validar campos
    if (!email || !password) {
      return res.status(400).json({ msg: 'Email e senha são obrigatórios' });
    }

    // Procurar usuário
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ msg: 'Credenciais inválidas' });
    }

    // Verificar senha
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ msg: 'Credenciais inválidas' });
    }

    // Gerar token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, privacy: user.privacy } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { registerUser, loginUser, getCurrentUser };
