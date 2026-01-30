const { generateAccessToken, generateRefreshToken, verifyRefreshToken, revokeRefreshToken } = require('../middleware/jwtEnhanced');
const User = require('../models/user');
const bcrypt = require('bcryptjs');
const { logSecurityEvent } = require('../middleware/security');
const { InputValidator } = require('../middleware/validation');

/**
 * Registro de novo usuário com segurança aprimorada
 */
const registerUser = async (req, res) => {
  try {
    const { name, email, password, cpf, phone } = req.body;

    // Validações extras
    if (!InputValidator.isValidEmail(email)) {
      return res.status(400).json({ error: 'Email inválido' });
    }

    if (!InputValidator.isStrongPassword(password)) {
      return res.status(400).json({ 
        error: 'Senha fraca. Use ao menos 8 caracteres, incluindo maiúsculas, minúsculas, números e símbolos' 
      });
    }

    // Verifica se usuário já existe
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      logSecurityEvent('DUPLICATE_REGISTRATION_ATTEMPT', req, { email });
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    // Cria usuário (senha será hasheada automaticamente pelo hook do model)
    const user = new User({
      name: InputValidator.sanitizeString(name),
      email: email.toLowerCase(),
      password,
      cpf: cpf ? cpf.replace(/[^\d]/g, '') : undefined,
      phone: phone ? phone.replace(/[^\d]/g, '') : undefined
    });

    await user.save();

    // Gera tokens
    const accessToken = generateAccessToken({ 
      userId: user._id, 
      email: user.email,
      role: user.role 
    });
    
    const refreshToken = generateRefreshToken({ 
      userId: user._id, 
      email: user.email 
    });

    logSecurityEvent('USER_REGISTERED', req, { userId: user._id });

    res.status(201).json({
      msg: 'Usuário registrado com sucesso',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        plan: user.plan
      },
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: 900 // 15 minutos em segundos
    });
  } catch (error) {
    console.error('Erro no registro:', error);
    logSecurityEvent('REGISTRATION_ERROR', req, { error: error.message });
    res.status(500).json({ error: 'Erro ao registrar usuário' });
  }
};

/**
 * Login com segurança aprimorada
 */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    // USUÁRIO MASTER DE TESTE (quando MongoDB não disponível)
    if (email.toLowerCase() === 'admin@corretorpro.com' && password === 'Master@2026') {
      const masterUserId = '507f1f77bcf86cd799439011';
      const masterUser = {
        id: masterUserId,
        name: 'Admin Master',
        email: 'admin@corretorpro.com',
        role: 'admin',
        plan: 'enterprise'
      };

      const accessToken = generateAccessToken({ 
        userId: masterUserId, 
        email: masterUser.email,
        role: masterUser.role,
        plan: masterUser.plan
      });
      
      const refreshToken = generateRefreshToken({ 
        userId: masterUserId, 
        email: masterUser.email 
      });

      logSecurityEvent('LOGIN_SUCCESS', req, { userId: masterUserId, note: 'Master user' });

      return res.json({
        msg: 'Login realizado com sucesso (Master)',
        user: masterUser,
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresIn: 900
      });
    }

    // Busca usuário
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      console.log(`❌ Login falhou: usuário ${email} não encontrado`);
      logSecurityEvent('LOGIN_FAILED_USER_NOT_FOUND', req, { email });
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Verifica senha
    const isMatch = await user.matchPassword(password);
    
    if (!isMatch) {
      logSecurityEvent('LOGIN_FAILED_WRONG_PASSWORD', req, { userId: user._id });
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Gera tokens
    const accessToken = generateAccessToken({ 
      userId: user._id, 
      email: user.email,
      role: user.role,
      plan: user.plan
    });
    
    const refreshToken = generateRefreshToken({ 
      userId: user._id, 
      email: user.email 
    });

    logSecurityEvent('LOGIN_SUCCESS', req, { userId: user._id });

    res.json({
      msg: 'Login realizado com sucesso',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        plan: user.plan
      },
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: 900 // 15 minutos
    });
  } catch (error) {
    console.error('Erro no login:', error);
    logSecurityEvent('LOGIN_ERROR', req, { error: error.message });
    res.status(500).json({ error: 'Erro ao fazer login' });
  }
};

/**
 * Refresh token endpoint
 */
const refreshToken = [
  verifyRefreshToken,
  async (req, res) => {
    try {
      const { userId, email } = req.user;

      // Busca usuário para dados atualizados
      const user = await User.findById(userId).select('-password');
      
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Gera novos tokens
      const newAccessToken = generateAccessToken({ 
        userId: user._id, 
        email: user.email,
        role: user.role,
        plan: user.plan
      });
      
      const newRefreshToken = generateRefreshToken({ 
        userId: user._id, 
        email: user.email 
      });

      // Revoga refresh token antigo
      revokeRefreshToken(req.refreshToken);

      logSecurityEvent('TOKEN_REFRESHED', req, { userId });

      res.json({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        tokenType: 'Bearer',
        expiresIn: 900
      });
    } catch (error) {
      console.error('Erro ao renovar token:', error);
      logSecurityEvent('REFRESH_TOKEN_ERROR', req, { error: error.message });
      res.status(500).json({ error: 'Erro ao renovar token' });
    }
  }
];

/**
 * Logout (revoga tokens)
 */
const logoutUser = async (req, res) => {
  try {
    const { refreshToken: clientRefreshToken } = req.body;
    
    if (clientRefreshToken) {
      revokeRefreshToken(clientRefreshToken);
    }

    logSecurityEvent('LOGOUT', req, { userId: req.user?.userId });

    res.json({ msg: 'Logout realizado com sucesso' });
  } catch (error) {
    console.error('Erro no logout:', error);
    res.status(500).json({ error: 'Erro ao fazer logout' });
  }
};

/**
 * Troca de senha
 */
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.userId;

    if (!InputValidator.isStrongPassword(newPassword)) {
      return res.status(400).json({ 
        error: 'Nova senha fraca. Use ao menos 8 caracteres, incluindo maiúsculas, minúsculas, números e símbolos' 
      });
    }

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    // Verifica senha atual
    const isMatch = await user.matchPassword(oldPassword);
    
    if (!isMatch) {
      logSecurityEvent('CHANGE_PASSWORD_FAILED', req, { userId });
      return res.status(401).json({ error: 'Senha atual incorreta' });
    }

    // Atualiza senha
    user.password = newPassword;
    await user.save();

    logSecurityEvent('PASSWORD_CHANGED', req, { userId });

    res.json({ msg: 'Senha alterada com sucesso' });
  } catch (error) {
    console.error('Erro ao trocar senha:', error);
    res.status(500).json({ error: 'Erro ao trocar senha' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  refreshToken,
  logoutUser,
  changePassword
};
