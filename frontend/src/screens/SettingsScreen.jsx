import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { colors, spacing, borderRadius } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const SettingsScreen = () => {
  const navigate = useNavigate();
  const { settings, updateSetting, updateSettings, resetSettings } = useSettings();
  const [savedMessage, setSavedMessage] = useState('');

  const showSaved = () => {
    setSavedMessage('Configurações salvas com sucesso!');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const handleReset = () => {
    if (window.confirm('Deseja restaurar todas as configurações padrão?')) {
      resetSettings();
      showSaved();
    }
  };

  const containerStyle = {
    minHeight: '100vh',
    background: settings.theme === 'dark' 
      ? '#1a1a1a' 
      : '#f5f7fa',
    color: settings.theme === 'dark' ? colors.border : colors.textMain,
    padding: spacing.md,
    transition: 'all 0.3s ease',
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    marginBottom: '30px',
    paddingBottom: '20px',
    borderBottom: `2px solid ${settings.theme === 'dark' ? colors.textMain : colors.border}`,
  };

  const backButtonStyle = {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: settings.theme === 'dark' ? colors.border : colors.textMain,
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: '600',
    margin: 0,
  };

  const sectionStyle = {
    background: settings.theme === 'dark' ? '#2a2a2a' : '#fff',
    borderRadius,
    padding: spacing.md,
    marginBottom: spacing.md,
    boxShadow: settings.theme === 'dark' 
      ? '0 2px 8px rgba(0,0,0,0.3)' 
      : '0 2px 8px rgba(0,0,0,0.1)',
    transition: 'all 0.3s ease',
  };

  const sectionTitleStyle = {
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '15px',
    color: settings.theme === 'dark' ? '#fff' : '#0f2744',
  };

  const settingGroupStyle = {
    marginBottom: spacing.md,
    paddingBottom: '15px',
    borderBottom: `1px solid ${settings.theme === 'dark' ? '#444' : colors.border}`,
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '500',
    color: settings.theme === 'dark' ? colors.border : colors.textMain,
  };

  const selectStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius,
    border: `2px solid ${settings.theme === 'dark' ? '#444' : colors.border}`,
    background: settings.theme === 'dark' ? '#1a1a1a' : '#fff',
    color: settings.theme === 'dark' ? colors.border : colors.textMain,
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  };

  const toggleContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '15px',
  };

  const toggleStyle = {
    width: '50px',
    height: '28px',
    borderRadius: '14px',
    background: settings.theme === 'dark' ? '#444' : colors.border,
    border: 'none',
    cursor: 'pointer',
    position: 'relative',
    transition: 'all 0.3s ease',
  };

  const toggleButtonStyle = (isActive) => ({
    position: 'absolute',
    top: '2px',
    left: isActive ? '26px' : '2px',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: isActive ? colors.primary : colors.textTertiary,
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
  });

  const previewBoxStyle = {
    background: settings.theme === 'dark' ? '#1a1a1a' : '#f9f9f9',
    border: `2px solid ${settings.theme === 'dark' ? '#444' : colors.border}`,
    borderRadius,
    padding: '15px',
    marginTop: '10px',
    color: settings.theme === 'dark' ? colors.border : colors.textMain,
  };

  const buttonGroupStyle = {
    display: 'flex',
    gap: '10px',
    marginTop: '30px',
    flexWrap: 'wrap',
  };

  const buttonStyle = (variant = 'primary') => ({
    padding: '12px 24px',
    borderRadius,
    border: 'none',
    fontWeight: '600',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    ...(variant === 'primary' && {
      background: colors.primary,
      color: '#fff',
    }),
    ...(variant === 'secondary' && {
      background: settings.theme === 'dark' ? '#444' : colors.border,
      color: settings.theme === 'dark' ? colors.border : colors.textMain,
    }),
    ...(variant === 'danger' && {
      background: colors.error,
      color: '#fff',
    }),
  });

  const descriptionStyle = {
    fontSize: '13px',
    color: settings.theme === 'dark' ? colors.textTertiary : colors.textSecondary,
    marginTop: '5px',
    marginBottom: '8px',
  };

  const messageStyle = {
    padding: '12px 16px',
    borderRadius,
    background: '#4caf50',
    color: '#fff',
    marginBottom: spacing.md,
    textAlign: 'center',
    fontWeight: '500',
    animation: 'slideIn 0.3s ease',
  };

  return (
    <div style={containerStyle}>
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        select:hover {
          border-color: ${colors.primary} !important;
        }
        
        select:focus {
          outline: none;
          border-color: ${colors.primary} !important;
          box-shadow: 0 0 0 3px rgba(38, 101, 184, 0.1);
        }
      `}</style>

      <div style={headerStyle}>
        <button style={backButtonStyle} onClick={() => navigate('/dashboard')}>
          ← Voltar
        </button>
        <h1 style={{ ...titleStyle, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MonoIcon name="settings" size={18} />
          Configurações
        </h1>
      </div>

      {savedMessage && <div style={messageStyle}>{savedMessage}</div>}

      {/* APARÊNCIA */}
      <div style={sectionStyle}>
        <h2 style={{ ...sectionTitleStyle, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MonoIcon name="palette" size={16} />
          Aparência
        </h2>

        <div style={settingGroupStyle}>
          <label style={labelStyle}>Tema</label>
          <select
            style={selectStyle}
            value={settings.theme}
            onChange={(e) => {
              updateSetting('theme', e.target.value);
              showSaved();
            }}
          >
            <option value="light">Claro</option>
            <option value="dark">Escuro</option>
          </select>
          <p style={descriptionStyle}>
            Escolha o modo de exibição que mais se adequa ao seu ambiente
          </p>
        </div>

        <div style={settingGroupStyle}>
          <label style={labelStyle}>Tamanho da Fonte</label>
          <select
            style={selectStyle}
            value={settings.fontSize}
            onChange={(e) => {
              updateSetting('fontSize', e.target.value);
              showSaved();
            }}
          >
            <option value="small">Pequeno</option>
            <option value="medium">Médio (Padrão)</option>
            <option value="large">Grande</option>
            <option value="extraLarge">Extra Grande</option>
          </select>
          <div style={previewBoxStyle}>
            <strong>Visualização:</strong> Este é um exemplo de texto no tamanho selecionado
          </div>
        </div>

        <div style={settingGroupStyle}>
          <label style={labelStyle}>Família de Fonte</label>
          <select
            style={selectStyle}
            value={settings.fontFamily}
            onChange={(e) => {
              updateSetting('fontFamily', e.target.value);
              showSaved();
            }}
          >
            <option value="system">Sistema (Padrão)</option>
            <option value="serif">Serifada (Georgia)</option>
            <option value="mono">Monoespacial (Courier)</option>
            <option value="modern">Moderna (Trebuchet)</option>
            <option value="readable">Legível (Calibri)</option>
          </select>
          <div style={previewBoxStyle}>
            <strong>Amostra:</strong> A rápida raposa marrom salta sobre o cão preguiçoso
          </div>
        </div>

        <div style={settingGroupStyle}>
          <label style={labelStyle}>Contraste</label>
          <select
            style={selectStyle}
            value={settings.contrast}
            onChange={(e) => {
              updateSetting('contrast', e.target.value);
              showSaved();
            }}
          >
            <option value="low">Baixo</option>
            <option value="normal">Normal (Padrão)</option>
            <option value="high">Alto</option>
          </select>
          <p style={descriptionStyle}>
            Aumente o contraste para melhor legibilidade
          </p>
        </div>
      </div>

      {/* NOTIFICAÇÕES */}
      <div style={sectionStyle}>
        <h2 style={{ ...sectionTitleStyle, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MonoIcon name="info" size={16} />
          Notificações
        </h2>

        <div style={toggleContainerStyle}>
          <div>
            <label style={labelStyle}>Notificações Ativadas</label>
            <p style={descriptionStyle}>
              Receba alertas sobre leads, tarefas e eventos
            </p>
          </div>
          <button
            style={{
              ...toggleStyle,
              background: settings.notifications ? colors.primary : (settings.theme === 'dark' ? '#444' : colors.border),
            }}
            onClick={() => {
              updateSetting('notifications', !settings.notifications);
              showSaved();
            }}
          >
            <div style={toggleButtonStyle(settings.notifications)} />
          </button>
        </div>

        <div style={toggleContainerStyle}>
          <div>
            <label style={labelStyle}>Som de Notificação</label>
            <p style={descriptionStyle}>
              Ative som quando receber notificações
            </p>
          </div>
          <button
            style={{
              ...toggleStyle,
              background: settings.soundEnabled ? colors.primary : (settings.theme === 'dark' ? '#444' : colors.border),
            }}
            onClick={() => {
              updateSetting('soundEnabled', !settings.soundEnabled);
              showSaved();
            }}
          >
            <div style={toggleButtonStyle(settings.soundEnabled)} />
          </button>
        </div>
      </div>

      {/* FUNCIONALIDADES */}
      <div style={sectionStyle}>
        <h2 style={{ ...sectionTitleStyle, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MonoIcon name="analytics" size={16} />
          Funcionalidades
        </h2>

        <div style={toggleContainerStyle}>
          <div>
            <label style={labelStyle}>Modo Compacto</label>
            <p style={descriptionStyle}>
              Reduz espaçamento para mais informações na tela
            </p>
          </div>
          <button
            style={{
              ...toggleStyle,
              background: settings.compactMode ? colors.primary : (settings.theme === 'dark' ? '#444' : colors.border),
            }}
            onClick={() => {
              updateSetting('compactMode', !settings.compactMode);
              showSaved();
            }}
          >
            <div style={toggleButtonStyle(settings.compactMode)} />
          </button>
        </div>

        <div style={toggleContainerStyle}>
          <div>
            <label style={labelStyle}>Salvamento Automático</label>
            <p style={descriptionStyle}>
              Salve alterações automaticamente enquanto trabalha
            </p>
          </div>
          <button
            style={{
              ...toggleStyle,
              background: settings.autoSave ? colors.primary : (settings.theme === 'dark' ? '#444' : colors.border),
            }}
            onClick={() => {
              updateSetting('autoSave', !settings.autoSave);
              showSaved();
            }}
          >
            <div style={toggleButtonStyle(settings.autoSave)} />
          </button>
        </div>

        <div style={toggleContainerStyle}>
          <div>
            <label style={labelStyle}>Mostrar Tutorial de Boas-vindas</label>
            <p style={descriptionStyle}>
              Exiba o guia ao acessar novas funcionalidades
            </p>
          </div>
          <button
            style={{
              ...toggleStyle,
              background: settings.showOnboarding ? colors.primary : (settings.theme === 'dark' ? '#444' : colors.border),
            }}
            onClick={() => {
              updateSetting('showOnboarding', !settings.showOnboarding);
              showSaved();
            }}
          >
            <div style={toggleButtonStyle(settings.showOnboarding)} />
          </button>
        </div>
      </div>

      {/* IDIOMA */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>🌐 Idioma & Região</h2>

        <div style={settingGroupStyle}>
          <label style={labelStyle}>Idioma</label>
          <select
            style={selectStyle}
            value={settings.language}
            onChange={(e) => {
              updateSetting('language', e.target.value);
              showSaved();
            }}
          >
            <option value="pt-BR">Português (Brasil)</option>
            <option value="en-US">English (United States)</option>
            <option value="es-ES">Español (España)</option>
          </select>
        </div>
      </div>

      {/* INFORMAÇÕES DO SISTEMA */}
      <div style={sectionStyle}>
        <h2 style={{ ...sectionTitleStyle, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MonoIcon name="info" size={16} />
          Sistema
        </h2>

        <div style={settingGroupStyle}>
          <label style={labelStyle}>Versão</label>
          <p style={descriptionStyle}>CorretorPRO Infinity v2.0.0</p>
        </div>

        <div style={settingGroupStyle}>
          <label style={labelStyle}>Última Sincronização</label>
          <p style={descriptionStyle}>{new Date().toLocaleString('pt-BR')}</p>
        </div>

        <div style={settingGroupStyle}>
          <label style={labelStyle}>Espaço em Disco Utilizado</label>
          <p style={descriptionStyle}>24.5 MB de 1 GB</p>
          <div style={{
            background: settings.theme === 'dark' ? '#1a1a1a' : '#f9f9f9',
            height: '8px',
            borderRadius: '4px',
            overflow: 'hidden',
            marginTop: '8px',
          }}>
            <div style={{
              background: colors.primary,
              height: '100%',
              width: '24.5%',
            }} />
          </div>
        </div>
      </div>

      {/* AÇÕES */}
      <div style={sectionStyle}>
        <h2 style={{ ...sectionTitleStyle, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MonoIcon name="check" size={16} />
          Ações
        </h2>

        <div style={buttonGroupStyle}>
          <button
            style={buttonStyle('primary')}
            onClick={() => {
              showSaved();
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="check" size={14} />
              Salvar Todas as Configurações
            </span>
          </button>

          <button
            style={buttonStyle('secondary')}
            onClick={() => navigate('/dashboard')}
          >
            ← Voltar ao Dashboard
          </button>

          <button
            style={buttonStyle('danger')}
            onClick={handleReset}
          >
            ↻ Restaurar Padrão
          </button>
        </div>

        <p style={{ ...descriptionStyle, marginTop: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MonoIcon name="info" size={14} />
          Dica: Suas configurações são salvas automaticamente no seu dispositivo
        </p>
      </div>
    </div>
  );
};

export default SettingsScreen;

