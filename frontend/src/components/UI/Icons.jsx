import React from 'react';
import {
  Home,
  Users,
  Building2,
  User,
  Plus,
  Search,
  Calendar,
  Check,
  AlertCircle,
  TrendingUp,
  Lightbulb,
  Brain,
} from 'lucide-react';

/**
 * Componente de ícone centralizado usando Lucide React
 * Todos os ícones têm 2px stroke conforme especificação
 */
export const Icon = ({ name, size = 24, color = 'currentColor', strokeWidth = 2, ...props }) => {
  const icons = {
    // Navegação
    home: Home,
    users: Users,
    building: Building2,
    user: User,
    
    // Ações
    plus: Plus,
    search: Search,
    calendar: Calendar,
    check: Check,
    
    // Status
    alert: AlertCircle,
    trending: TrendingUp,
    
    // IA
    lightbulb: Lightbulb,
    brain: Brain,
  };

  const IconComponent = icons[name];
  
  if (!IconComponent) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }

  return <IconComponent size={size} color={color} strokeWidth={strokeWidth} {...props} />;
};

// Exportar ícones individuais para uso direto
export {
  Home,
  Users,
  Building2,
  User,
  Plus,
  Search,
  Calendar,
  Check,
  AlertCircle,
  TrendingUp,
  Lightbulb,
  Brain,
};

