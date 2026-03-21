import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getApiBaseUrl } from '../config/api.config';
import { translateError } from '../utils/errorTranslator';
import { colors, spacing, borderRadius } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const UnidadesFormScreen = () => {
  const navigate = useNavigate();
  const { empreendimentoId } = useParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('unica'); // 'unica' ou 'lote'

  // Formulário para unidade única
  const [unidade, setUnidade] = useState({
    unitNumber: '',
    tipologia: '',
    price: '',
    area: '',
    status: 'Disponível',
    vista: '',
    andar: '',
    torre: '',
    descricao: ''
  });

  // Formulário para lote
  const [loteData, setLoteData] = useState('');
  const [loteFormat, setLoteFormat] = useState('json'); // 'json' ou 'csv'

  const handleUnidadeChange = (e) => {
    const { name, value } = e.target;
    setUnidade(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitUnica = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(`${getApiBaseUrl()}/api/unidades`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...unidade,
          empreendimento: empreendimentoId,
          price: parseInt(unidade.price),
          area: unidade.area ? parseInt(unidade.area) : null,
          andar: unidade.andar ? parseInt(unidade.andar) : null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao criar unidade');
      }

      setSuccess('Unidade cadastrada com sucesso!');
      setUnidade({
        unitNumber: '',
        tipologia: '',
        price: '',
        area: '',
        status: 'Disponível',
        vista: '',
        andar: '',
        torre: '',
        descricao: ''
      });
      
      setTimeout(() => navigate('/empreendimento/estoque'), 1500);
    } catch (err) {
      console.error('Erro:', err);
      setError(translateError(err) || 'Erro ao cadastrar unidade');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitLote = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      let unidades = [];

      if (loteFormat === 'json') {
        try {
          unidades = JSON.parse(loteData);
        } catch {
          throw new Error('JSON inválido. Verifique a formatação');
        }
      } else if (loteFormat === 'csv') {
        const linhas = loteData.trim().split('\n').filter(l => l.trim());
        if (linhas.length < 2) {
          throw new Error('CSV precisa ter pelo menos uma linha de cabeçalho e uma linha de dados');
        }
        const headers = linhas[0].split(',').map(h => h.trim().toLowerCase());
        
        unidades = linhas.slice(1).map(linha => {
          const valores = linha.split(',');
          const obj = {};
          headers.forEach((header, idx) => {
            obj[header] = valores[idx]?.trim();
          });
          return obj;
        });
      }

      if (!Array.isArray(unidades) || unidades.length === 0) {
        throw new Error('Nenhuma unidade para importar');
      }

      const response = await fetch(`${getApiBaseUrl()}/api/unidades/batch/${empreendimentoId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ unidades })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao importar unidades');
      }

      setSuccess(`${data.created} unidade(s) cadastrada(s) com sucesso!`);
      setLoteData('');
      
      setTimeout(() => navigate('/empreendimento/estoque'), 1500);
    } catch (err) {
      console.error('Erro:', err);
      setError(translateError(err) || 'Erro ao importar unidades');
    } finally {
      setLoading(false);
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
          color: colors.surface
        }}>
          <button 
            onClick={() => navigate(-1)}
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              border: 'none',
              borderRadius,
              padding: '10px 16px',
              color: colors.surface,
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '700'
            }}
          >
            ← Voltar
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800' }}>Cadastrar Unidades</h1>
            <p style={{ margin: '4px 0 0 0', opacity: 0.9 }}>Adicione apartamentos ao seu empreendimento</p>
          </div>
        </div>

        {/* Abas */}
        <div style={{ 
          display: 'flex', 
          gap: '12px', 
          marginBottom: '24px',
          flexWrap: 'wrap'
        }}>
          <button 
            onClick={() => setActiveTab('unica')}
            style={{
              padding: '12px 24px',
              borderRadius,
              border: 'none',
              background: activeTab === 'unica' ? colors.surface : 'rgba(255,255,255,0.2)',
              color: activeTab === 'unica' ? '#0f2744' : colors.surface,
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="clipboard" size={16} />
              Unidade por Unidade
            </span>
          </button>
          <button 
            onClick={() => setActiveTab('lote')}
            style={{
              padding: '12px 24px',
              borderRadius,
              border: 'none',
              background: activeTab === 'lote' ? colors.surface : 'rgba(255,255,255,0.2)',
              color: activeTab === 'lote' ? '#0f2744' : colors.surface,
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="chart" size={16} />
              Importar Lote
            </span>
          </button>
        </div>

        {/* Card Branco */}
        <div style={{ 
          background: colors.surface, 
          borderRadius: '18px', 
          padding: '32px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
        }}>
          {error && (
            <div style={{
              background: '#ffe5e5',
              color: '#d32f2f',
              padding: '14px 18px',
              borderRadius,
              marginBottom: spacing.md,
              border: '1px solid #ff9999'
            }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="warning" size={14} />
                {error}
              </span>
            </div>
          )}
          {success && (
            <div style={{
              background: '#e5ffe5',
              color: '#2e7d32',
              padding: '14px 18px',
              borderRadius,
              marginBottom: spacing.md,
              border: '1px solid #99ff99'
            }}>
              {success}
            </div>
          )}

          {/* Aba: Unidade Única */}
          {activeTab === 'unica' && (
            <form onSubmit={handleSubmitUnica}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                marginBottom: '24px'
              }}>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', color: '#2c3e50', marginBottom: '6px' }}>
                    Número <span style={{ color: '#d32f2f' }}>*</span>
                  </label>
                  <input 
                    type="text" 
                    name="unitNumber" 
                    placeholder="ex: 101, 1205B"
                    value={unidade.unitNumber}
                    onChange={handleUnidadeChange}
                    required
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', color: '#2c3e50', marginBottom: '6px' }}>
                    Tipologia <span style={{ color: '#d32f2f' }}>*</span>
                  </label>
                  <input 
                    type="text" 
                    name="tipologia" 
                    placeholder="ex: 2Q 65m², 3Q 82m²"
                    value={unidade.tipologia}
                    onChange={handleUnidadeChange}
                    required
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', color: '#2c3e50', marginBottom: '6px' }}>
                    Preço (R$) <span style={{ color: '#d32f2f' }}>*</span>
                  </label>
                  <input 
                    type="number" 
                    name="price" 
                    placeholder="285000"
                    value={unidade.price}
                    onChange={handleUnidadeChange}
                    required
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', color: '#2c3e50', marginBottom: '6px' }}>
                    Área (m²)
                  </label>
                  <input 
                    type="number" 
                    name="area" 
                    placeholder="65"
                    value={unidade.area}
                    onChange={handleUnidadeChange}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', color: '#2c3e50', marginBottom: '6px' }}>
                    Andar
                  </label>
                  <input 
                    type="number" 
                    name="andar" 
                    placeholder="1"
                    value={unidade.andar}
                    onChange={handleUnidadeChange}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', color: '#2c3e50', marginBottom: '6px' }}>
                    Torre
                  </label>
                  <input 
                    type="text" 
                    name="torre" 
                    placeholder="A"
                    value={unidade.torre}
                    onChange={handleUnidadeChange}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', color: '#2c3e50', marginBottom: '6px' }}>
                    Vista
                  </label>
                  <input 
                    type="text" 
                    name="vista" 
                    placeholder="ex: Parque, Mar"
                    value={unidade.vista}
                    onChange={handleUnidadeChange}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '700', color: '#2c3e50', marginBottom: '6px' }}>
                    Status
                  </label>
                  <select 
                    name="status" 
                    value={unidade.status}
                    onChange={handleUnidadeChange}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  >
                    <option value="Disponível">Disponível</option>
                    <option value="Reservada">Reservada</option>
                    <option value="Vendida">Vendida</option>
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontWeight: '700', color: '#2c3e50', marginBottom: '6px' }}>
                  Descrição
                </label>
                <textarea 
                  name="descricao" 
                  placeholder="Informações adicionais sobre a unidade"
                  value={unidade.descricao}
                  onChange={handleUnidadeChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: `1px solid ${colors.border}`,
                    borderRadius,
                    fontSize: '14px',
                    minHeight: '80px',
                    fontFamily: 'inherit'
                  }}
                />
              </div>
              <button 
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius,
                  border: 'none',
                  background: loading ? '#ccc' : `linear-gradient(135deg, #2ecc71 0%, ${colors.success} 100%)`,
                  color: colors.surface,
                  fontWeight: '700',
                  fontSize: '16px',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? 'Salvando...' : 'Cadastrar Unidade'}
              </button>
            </form>
          )}

          {/* Aba: Importar Lote */}
          {activeTab === 'lote' && (
            <form onSubmit={handleSubmitLote}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '700', color: '#2c3e50', marginBottom: '6px' }}>
                  Formato
                </label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button 
                    type="button"
                    onClick={() => setLoteFormat('json')}
                    style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius,
                      border: loteFormat === 'json' ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                      background: loteFormat === 'json' ? '#e3f2fd' : colors.surface,
                      color: '#2c3e50',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    JSON
                  </button>
                  <button 
                    type="button"
                    onClick={() => setLoteFormat('csv')}
                    style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius,
                      border: loteFormat === 'csv' ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                      background: loteFormat === 'csv' ? '#e3f2fd' : colors.surface,
                      color: '#2c3e50',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    CSV
                  </button>
                </div>
              </div>

              {loteFormat === 'json' && (
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: '8px' }}>
                    Exemplo: [{"{ \"unitNumber\": \"101\", \"tipologia\": \"2Q 65m²\", \"price\": 285000, \"andar\": 1, \"torre\": \"A\" }"}]
                  </p>
                  <textarea 
                    value={loteData}
                    onChange={(e) => setLoteData(e.target.value)}
                    placeholder='[{"unitNumber": "101", "tipologia": "2Q 65m²", "price": 285000}, ...]'
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '13px',
                      minHeight: '200px',
                      fontFamily: 'monospace'
                    }}
                  />
                </div>
              )}

              {loteFormat === 'csv' && (
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: '8px' }}>
                    Exemplo: unitNumber,tipologia,price,andar,torre
                  </p>
                  <textarea 
                    value={loteData}
                    onChange={(e) => setLoteData(e.target.value)}
                    placeholder='unitNumber,tipologia,price,andar,torre&#10;101,2Q 65m²,285000,1,A&#10;102,3Q 82m²,365000,1,A'
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '13px',
                      minHeight: '200px',
                      fontFamily: 'monospace'
                    }}
                  />
                </div>
              )}

              <button 
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius,
                  border: 'none',
                  background: loading ? '#ccc' : `linear-gradient(135deg, #2ecc71 0%, ${colors.success} 100%)`,
                  color: colors.surface,
                  fontWeight: '700',
                  fontSize: '16px',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? 'Importando...' : 'Importar Unidades'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default UnidadesFormScreen;

