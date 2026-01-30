const mongoose = require('mongoose');
const User = require('./models/user');
require('dotenv').config();

const createMasterUser = async () => {
  try {
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Conectado ao MongoDB');

    // Verificar se usuário master já existe
    const existingUser = await User.findOne({ email: 'admin@corretorpro.com' });
    
    if (existingUser) {
      console.log('⚠️  Usuário master já existe!');
      console.log('📧 Email: admin@corretorpro.com');
      console.log('🔑 Senha: Master@2026');
      console.log('\n✨ Use estas credenciais para fazer login');
      process.exit(0);
    }

    // Criar usuário master
    const masterUser = new User({
      name: 'Admin Master',
      email: 'admin@corretorpro.com',
      password: 'Master@2026', // Será hasheada automaticamente pelo hook
      cpf: '00000000000',
      phone: '(00) 00000-0000',
      address: 'Endereço Admin',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '00000-000',
      companyName: 'CorretorPRO Admin',
      role: 'admin',
      plan: 'enterprise',
      subscriptionStatus: 'active',
      subscriptionPrice: 0,
      isTeamLeader: true,
      teamRole: 'leader',
      privacy: {
        policyVersion: '1.0',
        termsVersion: '1.0',
        acceptedAt: new Date(),
        source: 'system',
        ip: '127.0.0.1',
        preferences: {
          necessary: true,
          analytics: true,
          marketing: true
        }
      }
    });

    await masterUser.save();

    console.log('✅ Usuário master criado com sucesso!');
    console.log('\n📋 Credenciais de Acesso:');
    console.log('═══════════════════════════════════════');
    console.log('📧 Email:  admin@corretorpro.com');
    console.log('🔑 Senha:  Master@2026');
    console.log('👤 Role:   admin');
    console.log('💼 Plano:  enterprise (acesso total)');
    console.log('═══════════════════════════════════════');
    console.log('\n✨ Use estas credenciais para fazer login em:');
    console.log('🌐 http://localhost:5173');
    console.log('\n💡 Dica: Este usuário tem acesso a todas as funcionalidades do sistema');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao criar usuário master:', error.message);
    process.exit(1);
  }
};

createMasterUser();
