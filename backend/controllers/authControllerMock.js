// Fallback Auth Controller - Funciona sem MongoDB
// Para testes rápidos locais

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mockDb = require('../utils/mockDb');

const USERS_MOCK = {};

// Gera tokens JWT
function generateTokens(userId, email) {
  const accessToken = jwt.sign(
    { userId, email },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    { userId, email },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
}

// Hash senha
async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

// Compara senha
async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

module.exports = {
  // Registro fallback
  registerUserMock: async (req, res) => {
    try {
      const { name, email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
      }

      // Verifica se já existe
      if (USERS_MOCK[email]) {
        return res.status(400).json({ error: 'Email já cadastrado' });
      }

      // Hash senha
      const hashedPassword = await hashPassword(password);

      // Cria usuário
      const userId = String(Date.now());
      USERS_MOCK[email] = {
        id: userId,
        name: name || 'Usuário',
        email,
        password: hashedPassword,
        role: 'corretor',
        plan: 'pro'
      };

      // Gera tokens
      const { accessToken, refreshToken } = generateTokens(userId, email);

      console.log(`✅ Usuário registrado (mock): ${email}`);

      res.status(201).json({
        msg: 'Usuário registrado com sucesso',
        user: {
          id: userId,
          name: USERS_MOCK[email].name,
          email: email,
          role: 'corretor',
          plan: 'pro'
        },
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresIn: 900
      });
    } catch (error) {
      console.error('Erro no registro (mock):', error);
      res.status(500).json({ error: 'Erro ao registrar' });
    }
  },

  // Login fallback
  loginUserMock: async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
      }

      // Procura usuário em memória
      const user = USERS_MOCK[email];

      if (!user) {
        console.log(`❌ Login falhou: usuário ${email} não encontrado`);
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      // Verifica senha
      const isMatch = await comparePassword(password, user.password);

      if (!isMatch) {
        console.log(`❌ Login falhou: senha incorreta para ${email}`);
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      // Gera tokens
      const { accessToken, refreshToken } = generateTokens(user.id, email);

      console.log(`✅ Login bem-sucedido (mock): ${email}`);

      res.json({
        msg: 'Login realizado com sucesso',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          plan: user.plan
        },
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresIn: 900
      });
    } catch (error) {
      console.error('Erro no login (mock):', error);
      res.status(500).json({ error: 'Erro ao fazer login' });
    }
  }
};
