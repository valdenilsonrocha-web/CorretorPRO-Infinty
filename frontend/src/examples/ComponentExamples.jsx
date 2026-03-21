import React, { useState } from 'react';
import { Button, Card, Input, Checkbox, Badge, FAB } from '../components/ui';
import { Plus, Search, Calendar, Check } from 'lucide-react';

/**
 * EXEMPLOS PRÁTICOS DE USO DOS COMPONENTES
 * 
 * Este arquivo demonstra como usar cada componente do Design System
 * em situações reais do CorretorPRO.
 */

// ============================================
// EXEMPLO 1: Formulário de Novo Cliente
// ============================================
export const NovoClienteForm = () => {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    aceiteTermos: false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Dados do cliente:', formData);
    // Integrar com API aqui
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <Card padding="md">
        <h2 className="text-2xl font-bold text-text-main mb-4">
          Novo Cliente
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome Completo"
            placeholder="João Silva"
            value={formData.nome}
            onChange={(e) => setFormData({...formData, nome: e.target.value})}
          />
          
          <Input
            label="E-mail"
            type="email"
            placeholder="joao@exemplo.com"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
          
          <Input
            label="Telefone"
            placeholder="(11) 99999-9999"
            value={formData.telefone}
            onChange={(e) => setFormData({...formData, telefone: e.target.value})}
          />
          
          <Checkbox
            label="Aceito receber comunicações por e-mail e WhatsApp"
            checked={formData.aceiteTermos}
            onChange={(e) => setFormData({...formData, aceiteTermos: e.target.checked})}
          />
          
          <div className="flex gap-2 pt-2">
            <Button variant="primary" size="md" fullWidth type="submit">
              Salvar Cliente
            </Button>
            <Button variant="secondary" size="md" fullWidth type="button">
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

// ============================================
// EXEMPLO 2: Lista de Clientes com Filtro
// ============================================
export const ListaClientesComFiltro = () => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const clientes = [
    { id: 1, nome: 'João Silva', status: 'Ativo', score: 85 },
    { id: 2, nome: 'Maria Santos', status: 'Inativo', score: 45 },
    { id: 3, nome: 'Carlos Oliveira', status: 'Ativo', score: 92 },
  ];

  const getStatusVariant = (status) => {
    return status === 'Ativo' ? 'success' : 'error';
  };

  const getScoreVariant = (score) => {
    if (score >= 75) return 'success';
    if (score >= 50) return 'warning';
    return 'error';
  };

  const clientesFiltrados = clientes.filter(cliente =>
    cliente.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background p-4">
      <h1 className="text-2xl font-bold text-text-main mb-4">
        Meus Clientes
      </h1>
      
      {/* Busca */}
      <div className="mb-4 relative">
        <Input
          placeholder="Buscar cliente..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Search 
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary"
          size={20}
        />
      </div>
      
      {/* Lista de Cards */}
      <div className="space-y-3">
        {clientesFiltrados.map(cliente => (
          <Card key={cliente.id} padding="md" hover>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-text-main text-lg mb-2">
                  {cliente.nome}
                </h3>
                <div className="flex gap-2">
                  <Badge variant={getStatusVariant(cliente.status)}>
                    {cliente.status}
                  </Badge>
                  <Badge variant={getScoreVariant(cliente.score)}>
                    Score: {cliente.score}
                  </Badge>
                </div>
              </div>
              <Button variant="secondary" size="sm">
                Ver Detalhes
              </Button>
            </div>
          </Card>
        ))}
      </div>
      
      {/* FAB para adicionar */}
      <FAB icon={<Plus />} onClick={() => alert('Adicionar cliente')} />
    </div>
  );
};

// ============================================
// EXEMPLO 3: Card de Propriedade
// ============================================
export const CardPropriedade = ({ propriedade }) => {
  return (
    <Card padding="md" hover>
      {/* Imagem (placeholder) */}
      <div className="w-full h-40 bg-background rounded mb-3 flex items-center justify-center">
        <span className="text-text-secondary">📷 Foto do Imóvel</span>
      </div>
      
      {/* Informações */}
      <h3 className="font-bold text-text-main text-lg mb-2">
        {propriedade.nome}
      </h3>
      
      <p className="text-text-secondary text-sm mb-3">
        {propriedade.endereco}
      </p>
      
      {/* Tags */}
      <div className="flex gap-2 mb-3">
        <Badge variant="primary">{propriedade.tipo}</Badge>
        <Badge variant="default">{propriedade.quartos} quartos</Badge>
        <Badge variant="default">{propriedade.area}m²</Badge>
      </div>
      
      {/* Preço e Ação */}
      <div className="flex justify-between items-center pt-3 border-t border-border">
        <div>
          <p className="text-xs text-text-secondary">Preço</p>
          <p className="text-xl font-bold text-primary">
            {propriedade.preco}
          </p>
        </div>
        <Button variant="primary" size="sm">
          Ver Detalhes
        </Button>
      </div>
    </Card>
  );
};

// Exemplo de uso do CardPropriedade
export const GaleriaImoveis = () => {
  const imoveis = [
    {
      id: 1,
      nome: 'Apartamento Vista Mar',
      endereco: 'Rua das Flores, 123 - Santos/SP',
      tipo: 'Apartamento',
      quartos: 3,
      area: 85,
      preco: 'R$ 450.000',
    },
    {
      id: 2,
      nome: 'Casa Residencial Verde',
      endereco: 'Av. Principal, 456 - São Paulo/SP',
      tipo: 'Casa',
      quartos: 4,
      area: 150,
      preco: 'R$ 780.000',
    },
  ];

  return (
    <div className="min-h-screen bg-background p-4">
      <h1 className="text-2xl font-bold text-text-main mb-4">
        Imóveis Disponíveis
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {imoveis.map(imovel => (
          <CardPropriedade key={imovel.id} propriedade={imovel} />
        ))}
      </div>
      
      <FAB icon={<Plus />} onClick={() => alert('Adicionar imóvel')} />
    </div>
  );
};

// ============================================
// EXEMPLO 4: Modal de Confirmação
// ============================================
export const ModalConfirmacao = ({ isOpen, onClose, onConfirm, titulo, mensagem }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-text-main bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card padding="md" className="max-w-md w-full">
        <h3 className="text-xl font-bold text-text-main mb-3">
          {titulo}
        </h3>
        
        <p className="text-text-secondary mb-6">
          {mensagem}
        </p>
        
        <div className="flex gap-2">
          <Button variant="primary" size="md" fullWidth onClick={onConfirm}>
            Confirmar
          </Button>
          <Button variant="secondary" size="md" fullWidth onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </Card>
    </div>
  );
};

// Exemplo de uso do Modal
export const TelaComModal = () => {
  const [modalOpen, setModalOpen] = useState(false);

  const handleDelete = () => {
    console.log('Item excluído!');
    setModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-background p-4 flex items-center justify-center">
      <Button variant="error" onClick={() => setModalOpen(true)}>
        Excluir Item
      </Button>
      
      <ModalConfirmacao
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleDelete}
        titulo="Confirmar Exclusão"
        mensagem="Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita."
      />
    </div>
  );
};

// ============================================
// EXEMPLO 5: Timeline de Atividades
// ============================================
export const TimelineAtividades = () => {
  const atividades = [
    {
      id: 1,
      tipo: 'visita',
      titulo: 'Visita ao Empreendimento',
      cliente: 'João Silva',
      hora: '10:00',
      status: 'concluida',
    },
    {
      id: 2,
      tipo: 'ligacao',
      titulo: 'Ligação de Follow-up',
      cliente: 'Maria Santos',
      hora: '14:30',
      status: 'pendente',
    },
    {
      id: 3,
      tipo: 'reuniao',
      titulo: 'Reunião de Fechamento',
      cliente: 'Carlos Oliveira',
      hora: '16:00',
      status: 'agendada',
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'concluida': return 'success';
      case 'pendente': return 'warning';
      case 'agendada': return 'primary';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'concluida': return <Check size={16} />;
      case 'pendente': return <Calendar size={16} />;
      case 'agendada': return <Calendar size={16} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <h1 className="text-2xl font-bold text-text-main mb-4">
        Atividades de Hoje
      </h1>
      
      <div className="space-y-3">
        {atividades.map((atividade, index) => (
          <Card key={atividade.id} padding="md" hover>
            <div className="flex items-start gap-3">
              {/* Linha do tempo */}
              <div className="flex flex-col items-center">
                <div className={`
                  w-8 h-8 rounded-full 
                  flex items-center justify-center
                  ${atividade.status === 'concluida' ? 'bg-success' : ''}
                  ${atividade.status === 'pendente' ? 'bg-warning' : ''}
                  ${atividade.status === 'agendada' ? 'bg-primary' : ''}
                  text-white
                `}>
                  {getStatusIcon(atividade.status)}
                </div>
                {index < atividades.length - 1 && (
                  <div className="w-0.5 h-12 bg-border mt-2"></div>
                )}
              </div>
              
              {/* Conteúdo */}
              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-text-main">
                    {atividade.titulo}
                  </h3>
                  <Badge variant={getStatusColor(atividade.status)}>
                    {atividade.hora}
                  </Badge>
                </div>
                
                <p className="text-text-secondary text-sm mb-2">
                  Cliente: {atividade.cliente}
                </p>
                
                {atividade.status !== 'concluida' && (
                  <Button variant="secondary" size="sm">
                    Marcar como Concluída
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// ============================================
// EXPORTAÇÕES
// ============================================
export default {
  NovoClienteForm,
  ListaClientesComFiltro,
  CardPropriedade,
  GaleriaImoveis,
  ModalConfirmacao,
  TelaComModal,
  TimelineAtividades,
};

