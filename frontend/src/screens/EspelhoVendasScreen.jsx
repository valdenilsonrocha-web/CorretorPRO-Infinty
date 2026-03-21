import React, { useState } from 'react';
import { Card, Input, Button, BottomNavigation } from '../components/ui';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

/**
 * Tela "Espelho de Vendas" (Grid de Unidades)
 * - Header: Nome do empreendimento e filtros de busca
 * - Grid System: Grade responsiva de células quadradas
 * - Cores por Status: Verde (Disponível), Amarelo (Reservado), Vermelho (Vendido)
 * - Célula: Número da unidade em branco (Bold) + preço menor abaixo
 */
const EspelhoVendasScreen = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState(2); // Tab "Imóveis"

  // Dados de exemplo (mock)
  const unidades = [
    { numero: '101', preco: 'R$ 280.000', status: 'Disponível' },
    { numero: '102', preco: 'R$ 290.000', status: 'Reservado' },
    { numero: '103', preco: 'R$ 285.000', status: 'Vendido' },
    { numero: '104', preco: 'R$ 295.000', status: 'Disponível' },
    { numero: '105', preco: 'R$ 310.000', status: 'Vendido' },
    { numero: '201', preco: 'R$ 320.000', status: 'Disponível' },
    { numero: '202', preco: 'R$ 315.000', status: 'Disponível' },
    { numero: '203', preco: 'R$ 325.000', status: 'Reservado' },
    { numero: '204', preco: 'R$ 330.000', status: 'Disponível' },
    { numero: '205', preco: 'R$ 340.000', status: 'Vendido' },
    { numero: '301', preco: 'R$ 350.000', status: 'Disponível' },
    { numero: '302', preco: 'R$ 345.000', status: 'Disponível' },
  ];

  const navItems = [
    { icon: <MonoIcon name="home" size={18} />, label: 'Início' },
    { icon: <MonoIcon name="team" size={18} />, label: 'Clientes' },
    { icon: <MonoIcon name="building" size={18} />, label: 'Imóveis' },
    { icon: <MonoIcon name="user" size={18} />, label: 'Perfil' },
  ];

  // Mapear status para cores
  const getStatusColor = (status) => {
    switch (status) {
      case 'Disponível':
        return 'bg-success';
      case 'Reservado':
        return 'bg-warning';
      case 'Vendido':
        return 'bg-error';
      default:
        return 'bg-text-secondary';
    }
  };

  // Filtrar unidades baseado na busca
  const unidadesFiltradas = unidades.filter(unidade =>
    unidade.numero.includes(searchTerm) || 
    unidade.preco.includes(searchTerm) ||
    unidade.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="bg-primary text-colors.surface p-4">
        <h1 className="text-2xl font-bold mb-1">Residencial Vista Verde</h1>
        <p className="text-sm opacity-90">12 unidades disponíveis</p>
      </header>

      {/* Filtros de Busca */}
      <div className="p-4">
        <Input
          placeholder="Buscar por número, preço ou status..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-3"
        />

        {/* Legenda de Cores */}
        <div className="flex gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-success"></div>
            <span className="text-text-secondary">Disponível</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-warning"></div>
            <span className="text-text-secondary">Reservado</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-error"></div>
            <span className="text-text-secondary">Vendido</span>
          </div>
        </div>
      </div>

      {/* Grid de Unidades */}
      <div className="px-4 pb-4">
        <div className="grid grid-cols-3 gap-3">
          {unidadesFiltradas.map((unidade) => (
            <button
              key={unidade.numero}
              className={`
                ${getStatusColor(unidade.status)}
                aspect-square
                rounded-card
                flex flex-col items-center justify-center
                shadow-card hover:shadow-card-hover
                transition-all duration-200
                active:scale-95
                text-colors.surface
              `}
              onClick={() => alert(`Unidade ${unidade.numero} - ${unidade.status}`)}
            >
              <span className="text-2xl font-bold mb-1">
                {unidade.numero}
              </span>
              <span className="text-xs opacity-90">
                {unidade.preco}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Resumo de Estatísticas */}
      <div className="px-4">
        <Card padding="md">
          <h3 className="font-semibold text-text-main mb-2">Resumo do Empreendimento</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-success">
                {unidades.filter(u => u.status === 'Disponível').length}
              </p>
              <p className="text-xs text-text-secondary">Disponíveis</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-warning">
                {unidades.filter(u => u.status === 'Reservado').length}
              </p>
              <p className="text-xs text-text-secondary">Reservados</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-error">
                {unidades.filter(u => u.status === 'Vendido').length}
              </p>
              <p className="text-xs text-text-secondary">Vendidos</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation 
        items={navItems}
        activeIndex={activeTab}
        onItemClick={setActiveTab}
      />
    </div>
  );
};

export default EspelhoVendasScreen;
