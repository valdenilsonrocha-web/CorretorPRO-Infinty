import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiBaseUrl } from '../config/api.config';
import { translateError } from '../utils/errorTranslator';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const EmpreendimentoFormScreen = () => {
  const navigate = useNavigate();
  const [loadingCep, setLoadingCep] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    cep: '',
    address: '',
    numero: '',
    complemento: '',
    bairro: '',
    city: '',
    estado: '',
    description: '',
    deliveryDate: '',
    totalUnits: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [touched, setTouched] = useState({});

  const handleCepChange = async (e) => {
    const cep = e.target.value.replace(/\D/g, ''); // Remove caracteres não numéricos
    setFormData(prev => ({ ...prev, cep: e.target.value }));

    // Buscar endereço quando CEP tiver 8 dígitos
    if (cep.length === 8) {
      setLoadingCep(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();
        
        if (!data.erro) {
          setFormData(prev => ({
            ...prev,
            address: data.logradouro || prev.address,
            bairro: data.bairro || prev.bairro,
            city: data.localidade || prev.city,
            estado: data.uf || prev.estado
          }));
          setSuccess('✓ Endereço preenchido automaticamente!');
          setTimeout(() => setSuccess(''), 3000);
        } else {
          setError('CEP não encontrado!');
          setTimeout(() => setError(''), 3000);
        }
      } catch (error) {
        console.error('Erro ao buscar CEP:', error);
        setError('Erro ao buscar CEP. Verifique sua conexão.');
        setTimeout(() => setError(''), 3000);
      } finally {
        setLoadingCep(false);
      }
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const isFieldInvalid = (fieldName) => {
    return touched[fieldName] && !formData[fieldName];
  };

  const getInputStyle = (fieldName, isRequired = false) => {
    const baseStyle = {
      width: '100%',
      padding: '12px 16px',
      borderRadius,
      border: '1px solid #dfe6e9',
      fontSize: '14px',
      transition: 'all 0.3s ease',
      fontFamily: 'inherit'
    };

    if (isRequired && isFieldInvalid(fieldName)) {
      return {
        ...baseStyle,
        border: '2px solid #d32f2f',
        background: '#fff5f5'
      };
    }

    return baseStyle;
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '6px',
    fontWeight: '600',
    color: '#2c3e50',
    fontSize: '14px'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validação de campos obrigatórios
    if (!formData.name || !formData.cep || !formData.address || !formData.city || !formData.estado) {
      setError('Por favor, preencha todos os campos obrigatórios');
      setTouched({
        name: true,
        cep: true,
        address: true,
        city: true,
        estado: true
      });
      return;
    }

    const apiUrl = `${getApiBaseUrl()}/api/empreendimentos`;
    console.log('Enviando para:', apiUrl);
    console.log('Dados:', formData);

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      console.log('Status da resposta:', response.status, response.statusText);

      let data;
      try {
        data = await response.json();
        console.log('Resposta JSON:', data);
      } catch (parseErr) {
        console.error('Erro ao fazer parse JSON:', parseErr);
        data = null;
      }

      if (!response.ok) {
        console.error('Erro da API:', data);
        throw new Error(data?.error || `Erro HTTP ${response.status}: ${response.statusText}`);
      }

      setSuccess('✓ Empreendimento cadastrado com sucesso!');

      console.log('Empreendimento salvo:', data);
      setTimeout(() => {
        navigate('/construtora');
      }, 2000);
    } catch (err) {
      console.error('Erro ao cadastrar:', err);
      setError(translateError(err) || 'Erro ao cadastrar empreendimento');
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: `linear-gradient(135deg, #0f2744 0%, ${colors.primary} 100%)`,
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '16px', 
          marginBottom: '32px',
          color: colors.surface,
        }}>
          <button 
            onClick={() => navigate('/construtora')}
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              border: 'none',
              borderRadius,
              padding: '10px 14px',
              color: colors.surface,
              cursor: 'pointer',
              fontSize: '18px',
              transition: 'all 0.3s ease'
            }}
          >
            ←
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: '32px', fontWeight: '800' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="construction" size={22} />
                Novo Empreendimento
              </span>
            </h1>
            <p style={{ margin: '6px 0 0 0', opacity: 0.9, fontSize: '14px' }}>
              Cadastre um novo empreendimento na plataforma
            </p>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div style={{
            background: '#fee',
            color: colors.error,
            padding: spacing.sm,
            borderRadius,
            marginBottom: spacing.md,
            fontWeight: '600'
          }}>
            {error}
          </div>
        )}
        {success && (
          <div style={{
            background: '#e8f5e9',
            color: '#2e7d32',
            padding: spacing.sm,
            borderRadius,
            marginBottom: spacing.md,
            fontWeight: '600'
          }}>
            {success}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{
            background: colors.surface,
            borderRadius: '18px',
            padding: '32px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
          }}>
            {/* Informações Básicas */}
            <div style={{ marginBottom: '32px' }}>
              <h3 style={{ 
                margin: '0 0 20px 0', 
                color: colors.primary, 
                fontSize: '20px',
                fontWeight: '800',
                borderBottom: '2px solid #f0f0f0',
                paddingBottom: '12px'
              }}>
                Informações Básicas
              </h3>

              <div style={{ display: 'grid', gap: '20px' }}>
                <div>
                  <label style={labelStyle}>
                    Nome do Empreendimento <span style={{ color: '#d32f2f' }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, name: true }))}
                    placeholder="Ex: Residencial Jardim das Flores"
                    style={getInputStyle('name', true)}
                  />
                  {isFieldInvalid('name') && (
                    <span style={{ color: '#d32f2f', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                      Campo obrigatório
                    </span>
                  )}
                </div>

                <div>
                  <label style={labelStyle}>
                    Descrição
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    placeholder="Descreva as características principais do empreendimento..."
                    rows={4}
                    style={{
                      ...getInputStyle('description', false),
                      resize: 'vertical'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={labelStyle}>
                      Data de Entrega
                    </label>
                    <input
                      type="date"
                      value={formData.deliveryDate}
                      onChange={(e) => handleChange('deliveryDate', e.target.value)}
                      style={getInputStyle('deliveryDate', false)}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>
                      Total de Unidades
                    </label>
                    <input
                      type="number"
                      value={formData.totalUnits}
                      onChange={(e) => handleChange('totalUnits', e.target.value)}
                      placeholder="Ex: 120"
                      style={getInputStyle('totalUnits', false)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Localização */}
            <div>
              <h3 style={{ 
                margin: '0 0 20px 0', 
                color: colors.primary, 
                fontSize: '20px',
                fontWeight: '800',
                borderBottom: '2px solid #f0f0f0',
                paddingBottom: '12px'
              }}>
                Localização
              </h3>

              <div style={{ display: 'grid', gap: '20px' }}>
                {/* CEP com busca automática */}
                <div>
                  <label style={labelStyle}>
                    📮 CEP <span style={{ color: '#d32f2f' }}>*</span>
                    {loadingCep && (
                      <span style={{ 
                        color: colors.warning, 
                        fontSize: '12px', 
                        marginLeft: '8px',
                        fontWeight: '400'
                      }}>
                        Buscando...
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    value={formData.cep}
                    onChange={handleCepChange}
                    onBlur={() => setTouched(prev => ({ ...prev, cep: true }))}
                    placeholder="00000-000"
                    maxLength="9"
                    style={getInputStyle('cep', true)}
                  />
                  {isFieldInvalid('cep') && (
                    <span style={{ color: '#d32f2f', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                      Campo obrigatório
                    </span>
                  )}
                </div>

                <div>
                  <label style={labelStyle}>
                    Endereço (Rua/Avenida) <span style={{ color: '#d32f2f' }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, address: true }))}
                    placeholder="Ex: Avenida Paulista"
                    style={getInputStyle('address', true)}
                  />
                  {isFieldInvalid('address') && (
                    <span style={{ color: '#d32f2f', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                      Campo obrigatório
                    </span>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '16px' }}>
                  <div>
                    <label style={labelStyle}>
                      Número
                    </label>
                    <input
                      type="text"
                      value={formData.numero}
                      onChange={(e) => handleChange('numero', e.target.value)}
                      placeholder="1234"
                      style={getInputStyle('numero', false)}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>
                      Complemento
                    </label>
                    <input
                      type="text"
                      value={formData.complemento}
                      onChange={(e) => handleChange('complemento', e.target.value)}
                      placeholder="Ex: Sala 101, Bloco A"
                      style={getInputStyle('complemento', false)}
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>
                    Bairro
                  </label>
                  <input
                    type="text"
                    value={formData.bairro}
                    onChange={(e) => handleChange('bairro', e.target.value)}
                    placeholder="Ex: Bela Vista"
                    style={getInputStyle('bairro', false)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 100px', gap: '16px' }}>
                  <div>
                    <label style={labelStyle}>
                      Cidade <span style={{ color: '#d32f2f' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => handleChange('city', e.target.value)}
                      onBlur={() => setTouched(prev => ({ ...prev, city: true }))}
                      placeholder="Ex: São Paulo"
                      style={getInputStyle('city', true)}
                    />
                    {isFieldInvalid('city') && (
                      <span style={{ color: '#d32f2f', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                        Campo obrigatório
                      </span>
                    )}
                  </div>

                  <div>
                    <label style={labelStyle}>
                      UF
                    </label>
                    <input
                      type="text"
                      value={formData.estado}
                      onChange={(e) => handleChange('estado', e.target.value.toUpperCase())}
                      placeholder="SP"
                      maxLength="2"
                      style={getInputStyle('estado', false)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Botões */}
            <div style={{ 
              display: 'flex', 
              gap: '12px', 
              marginTop: '32px',
              paddingTop: '24px',
              borderTop: '2px solid #f0f0f0'
            }}>
              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: spacing.sm,
                  borderRadius,
                  border: 'none',
                  background: `linear-gradient(135deg, #2ecc71 0%, ${colors.success} 100%)`,
                  color: colors.surface,
                  fontSize: '16px',
                  fontWeight: '800',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 12px rgba(46, 204, 113, 0.3)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(46, 204, 113, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(46, 204, 113, 0.3)';
                }}
              >
                💾 Salvar Empreendimento
              </button>

              <button
                type="button"
                onClick={() => navigate('/construtora')}
                style={{
                  padding: `${spacing.sm} 32px`,
                  borderRadius,
                  border: '2px solid #dfe6e9',
                  background: colors.surface,
                  color: '#2c3e50',
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#f8f9fa';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = colors.surface;
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmpreendimentoFormScreen;

