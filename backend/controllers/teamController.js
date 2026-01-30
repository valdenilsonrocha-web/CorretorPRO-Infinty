const Team = require('../models/Team');
const User = require('../models/user');

// Criar nova equipe
exports.createTeam = async (req, res) => {
  try {
    const { name, description, memberIds } = req.body;
    const leaderId = req.user._id; // Assumindo que o middleware auth adiciona o usuário

    // Verificar se o usuário já é líder de uma equipe
    const existingTeam = await Team.findOne({ leader: leaderId, isActive: true });
    if (existingTeam) {
      return res.status(400).json({ message: 'Você já é líder de uma equipe' });
    }

    // Criar a equipe
    const team = new Team({
      name,
      description,
      leader: leaderId,
      members: [{ userId: leaderId, role: 'leader' }]
    });

    // Adicionar membros se fornecidos
    if (memberIds && memberIds.length > 0) {
      for (const memberId of memberIds) {
        team.members.push({ userId: memberId, role: 'member' });
        // Atualizar o usuário
        await User.findByIdAndUpdate(memberId, {
          teamId: team._id,
          teamRole: 'member'
        });
      }
    }

    await team.save();

    // Atualizar o líder
    await User.findByIdAndUpdate(leaderId, {
      isTeamLeader: true,
      teamId: team._id,
      teamRole: 'leader'
    });

    res.status(201).json({ message: 'Equipe criada com sucesso', team });
  } catch (error) {
    console.error('Erro ao criar equipe:', error);
    res.status(500).json({ message: 'Erro ao criar equipe', error: error.message });
  }
};

// Obter detalhes da equipe
exports.getTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const team = await Team.findById(teamId)
      .populate('leader', 'name email')
      .populate('members.userId', 'name email cpf phone');

    if (!team) {
      return res.status(404).json({ message: 'Equipe não encontrada' });
    }

    res.json(team);
  } catch (error) {
    console.error('Erro ao buscar equipe:', error);
    res.status(500).json({ message: 'Erro ao buscar equipe', error: error.message });
  }
};

// Obter equipe do usuário logado
exports.getMyTeam = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user.teamId) {
      return res.status(404).json({ message: 'Você não pertence a nenhuma equipe' });
    }

    const team = await Team.findById(user.teamId)
      .populate('leader', 'name email')
      .populate('members.userId', 'name email cpf phone');

    res.json(team);
  } catch (error) {
    console.error('Erro ao buscar equipe:', error);
    res.status(500).json({ message: 'Erro ao buscar equipe', error: error.message });
  }
};

// Adicionar membro à equipe
exports.addMember = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { userId, role } = req.body;
    const requesterId = req.user._id;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Equipe não encontrada' });
    }

    // Verificar se o requester é o líder
    if (team.leader.toString() !== requesterId.toString()) {
      return res.status(403).json({ message: 'Apenas o líder pode adicionar membros' });
    }

    // Verificar se o usuário já é membro
    const isMember = team.members.some(m => m.userId.toString() === userId);
    if (isMember) {
      return res.status(400).json({ message: 'Usuário já é membro da equipe' });
    }

    await team.addMember(userId, role || 'member');

    // Atualizar o usuário
    await User.findByIdAndUpdate(userId, {
      teamId: team._id,
      teamRole: role || 'member'
    });

    res.json({ message: 'Membro adicionado com sucesso', team });
  } catch (error) {
    console.error('Erro ao adicionar membro:', error);
    res.status(500).json({ message: 'Erro ao adicionar membro', error: error.message });
  }
};

// Remover membro da equipe
exports.removeMember = async (req, res) => {
  try {
    const { teamId, userId } = req.params;
    const requesterId = req.user._id;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Equipe não encontrada' });
    }

    // Verificar se o requester é o líder
    if (team.leader.toString() !== requesterId.toString()) {
      return res.status(403).json({ message: 'Apenas o líder pode remover membros' });
    }

    // Não permitir remover o líder
    if (team.leader.toString() === userId) {
      return res.status(400).json({ message: 'Não é possível remover o líder da equipe' });
    }

    await team.removeMember(userId);

    // Atualizar o usuário
    await User.findByIdAndUpdate(userId, {
      teamId: null,
      teamRole: 'none'
    });

    res.json({ message: 'Membro removido com sucesso', team });
  } catch (error) {
    console.error('Erro ao remover membro:', error);
    res.status(500).json({ message: 'Erro ao remover membro', error: error.message });
  }
};

// Criar evento
exports.createEvent = async (req, res) => {
  try {
    const { teamId } = req.params;
    const eventData = req.body;
    const creatorId = req.user._id;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Equipe não encontrada' });
    }

    // Verificar permissão
    const member = team.members.find(m => m.userId.toString() === creatorId.toString());
    if (!member && team.leader.toString() !== creatorId.toString()) {
      return res.status(403).json({ message: 'Você não tem permissão para criar eventos' });
    }

    await team.addEvent({ ...eventData, createdBy: creatorId });

    res.status(201).json({ message: 'Evento criado com sucesso', team });
  } catch (error) {
    console.error('Erro ao criar evento:', error);
    res.status(500).json({ message: 'Erro ao criar evento', error: error.message });
  }
};

// Atualizar evento
exports.updateEvent = async (req, res) => {
  try {
    const { teamId, eventId } = req.params;
    const updates = req.body;
    const userId = req.user._id;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Equipe não encontrada' });
    }

    const event = team.events.id(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Evento não encontrado' });
    }

    // Verificar permissão
    if (event.createdBy.toString() !== userId.toString() && team.leader.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Você não tem permissão para editar este evento' });
    }

    Object.assign(event, updates);
    await team.save();

    res.json({ message: 'Evento atualizado com sucesso', event });
  } catch (error) {
    console.error('Erro ao atualizar evento:', error);
    res.status(500).json({ message: 'Erro ao atualizar evento', error: error.message });
  }
};

// Deletar evento
exports.deleteEvent = async (req, res) => {
  try {
    const { teamId, eventId } = req.params;
    const userId = req.user._id;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Equipe não encontrada' });
    }

    const event = team.events.id(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Evento não encontrado' });
    }

    // Verificar permissão
    if (event.createdBy.toString() !== userId.toString() && team.leader.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Você não tem permissão para deletar este evento' });
    }

    event.remove();
    await team.save();

    res.json({ message: 'Evento deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar evento:', error);
    res.status(500).json({ message: 'Erro ao deletar evento', error: error.message });
  }
};

// Atualizar métricas da equipe
exports.updateMetrics = async (req, res) => {
  try {
    const { teamId } = req.params;
    const metricsData = req.body;
    const userId = req.user._id;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Equipe não encontrada' });
    }

    // Verificar se é o líder
    if (team.leader.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Apenas o líder pode atualizar as métricas' });
    }

    await team.updateMetrics(metricsData);

    res.json({ message: 'Métricas atualizadas com sucesso', metrics: team.metrics });
  } catch (error) {
    console.error('Erro ao atualizar métricas:', error);
    res.status(500).json({ message: 'Erro ao atualizar métricas', error: error.message });
  }
};

// Obter usuários disponíveis para adicionar à equipe
exports.getAvailableUsers = async (req, res) => {
  try {
    const { teamId } = req.params;
    const requesterId = req.user._id;

    // Verificar se o requester é o líder da equipe
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Equipe não encontrada' });
    }

    if (team.leader.toString() !== requesterId.toString()) {
      return res.status(403).json({ message: 'Apenas o líder pode visualizar usuários disponíveis' });
    }

    // Buscar usuários que não estão em nenhuma equipe e não são admin (com limite para performance)
    const availableUsers = await User.find({
      teamId: null,
      role: { $in: ['corretor', 'gerente'] },
      _id: { $ne: requesterId }
    })
    .select('_id name email cpf phone role companyName')
    .sort({ name: 1 })
    .limit(100)
    .lean(); // Use lean() para melhor performance

    res.json({
      message: 'Usuários disponíveis encontrados',
      users: availableUsers,
      count: availableUsers.length
    });
  } catch (error) {
    console.error('Erro ao buscar usuários disponíveis:', error);
    res.status(500).json({ message: 'Erro ao buscar usuários disponíveis', error: error.message });
  }
};

// Obter usuários para integração com equipe (sem filtro de teamId)
exports.getAllAvailableUsers = async (req, res) => {
  try {
    const requesterId = req.user._id;

    // Verificar se é um líder de equipe (com select para performance)
    const userLeader = await User.findById(requesterId).select('isTeamLeader');
    if (!userLeader.isTeamLeader) {
      return res.status(403).json({ message: 'Apenas líderes de equipe podem acessar isso' });
    }

    // Buscar usuários que não estão em equipe (com limite para performance)
    const availableUsers = await User.find({
      teamId: null,
      role: { $in: ['corretor', 'gerente'] },
      _id: { $ne: requesterId }
    })
    .select('_id name email cpf phone role companyName')
    .sort({ name: 1 })
    .limit(500)
    .lean(); // Use lean() para melhor performance

    res.json({
      message: 'Usuários disponíveis encontrados',
      users: availableUsers,
      count: availableUsers.length
    });
  } catch (error) {
    console.error('Erro ao buscar usuários disponíveis:', error);
    res.status(500).json({ message: 'Erro ao buscar usuários disponíveis', error: error.message });
  }
};

module.exports = exports;
