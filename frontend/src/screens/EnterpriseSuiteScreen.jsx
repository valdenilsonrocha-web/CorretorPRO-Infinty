import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { translateError } from '../utils/errorTranslator';
import { useNavigate } from 'react-router-dom';
import { getApiBaseUrl } from '../config/api.config';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const tabs = [
  { id: 'estoque', label: 'Estoque Vivo' },
  { id: 'pipeline', label: 'Pipeline Obra' },
  { id: 'simulador', label: 'Simulador' },
  { id: 'reservas', label: 'Reservas' },
  { id: 'materiais', label: 'Materiais' },
  { id: 'bi', label: 'BI Vendas' }
];

const formatCurrency = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value || 0);

const EnterpriseSuiteScreen = () => {
  const navigate = useNavigate();
  const plan = typeof localStorage !== 'undefined' ? (localStorage.getItem('plan') || 'Construtora') : 'Construtora';

  const [activeTab, setActiveTab] = useState('estoque');
  const [period, setPeriod] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [savingPipeline, setSavingPipeline] = useState(false);
  const [uploadingMaterial, setUploadingMaterial] = useState(false);
  const [showReservaModal, setShowReservaModal] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [reservaForm, setReservaForm] = useState({ cliente: '', documentos: 'Pendente', status: 'Reservado' });
  const [simInputs, setSimInputs] = useState({ programa: 'MCMV/CVA', entrada: 30000, subsidio: 0, prazo: 360, valorUnidade: 300000 });
  const [simResult, setSimResult] = useState(null);
  const [data, setData] = useState({
    inventory: [],
    reservas: [],
    pipeline: [],
    campanhas: [],
    materiais: [],
    bi: { canaisTop: [] },
    period: '30d'
  });

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/construtora/overview?period=${period}`);
      if (!res.ok) throw new Error('Falha ao carregar dados da construtora');
      const json = await res.json();
      setData({
        inventory: json.inventory || [],
        reservas: json.reservas || [],
        pipeline: json.pipeline || [],
        campanhas: json.campanhas || [],
        materiais: json.materiais || [],
        bi: json.bi || { canaisTop: [] },
        period: json.period || period,
      });
    } catch (err) {
      setError(translateError(err) || 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const sendWebhook = async (payload) => {
    try {
      await fetch(`${getApiBaseUrl()}/api/construtora/webhook/reserva`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload || {})
      });
    } catch (err) {
      // ignora erro de webhook
    }
  };

  const handleReservaSubmit = async () => {
    if (!selectedUnit) return;
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/construtora/reservas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...reservaForm, unidade: selectedUnit.unidade })
      });
      if (!res.ok) throw new Error('Falha ao reservar');
      const json = await res.json();
      setSuccess('Reserva registrada');
      setShowReservaModal(false);
      fetchOverview();
      sendWebhook(json.reserva || {});
    } catch (err) {
      setError(translateError(err) || 'Erro ao reservar');
    }
  };

  const handlePipelineSave = async () => {
    setSavingPipeline(true);
    setSuccess('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/construtora/pipeline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stages: data.pipeline, campanhas: data.campanhas })
      });
      if (!res.ok) throw new Error('Falha ao salvar pipeline');
      const json = await res.json();
      setData((prev) => ({ ...prev, pipeline: json.pipeline || prev.pipeline, campanhas: json.campanhas || prev.campanhas }));
      setSuccess('Pipeline e campanhas salvos');
    } catch (err) {
      setError(translateError(err) || 'Erro ao salvar pipeline');
    } finally {
      setSavingPipeline(false);
    }
  };

  const handleUploadMaterial = async () => {
    setUploadingMaterial(true);
    setSuccess('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/construtora/materiais/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo: 'Memorial', nome: 'Novo material', tamanho: '1.0MB' })
      });
      if (!res.ok) throw new Error('Falha no upload');
      const json = await res.json();
      setData((prev) => ({ ...prev, materiais: [json.material, ...prev.materiais] }));
      setSuccess('Material enviado');
    } catch (err) {
      setError(translateError(err) || 'Erro ao enviar material');
    } finally {
      setUploadingMaterial(false);
    }
  };

  const handleSimular = async () => {
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/construtora/simulador`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(simInputs)
      });
      if (!res.ok) throw new Error('Falha na simulação');
      const json = await res.json();
      setSimResult(json.simulacao);
      setSuccess('Simulação gerada');
    } catch (err) {
      setError(translateError(err) || 'Erro ao simular');
    }
  };

  const handleGerarProposta = async () => {
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/construtora/proposta`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ unidade: selectedUnit?.unidade, cliente: reservaForm.cliente || 'Cliente', simulacao: simResult || simInputs })
      });
      if (!res.ok) throw new Error('Falha ao gerar proposta');
      const json = await res.json();
      setSuccess('Proposta gerada e pronta para envio');
      sendWebhook({ event: 'proposta', payload: json });
    } catch (err) {
      setError(translateError(err) || 'Erro ao gerar proposta');
    }
  };

  const periodOptions = useMemo(() => ([
    { value: '30d', label: '30 dias' },
    { value: '60d', label: '60 dias' },
    { value: '90d', label: '90 dias' },
  ]), []);

  // Acesso liberado para testes (sem bloqueio por plano)

  return (
    <div style={{ minHeight: '100vh', background: `linear-gradient(135deg, #0f2744 0%, ${colors.primary} 100%)` }}>
      <div style={{
        background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`,
        padding: spacing.md,
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        marginBottom: '24px'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button onClick={() => navigate('/select-user-type')} style={{
              background: 'rgba(255, 255, 255, 0.15)',
              border: 'none',
              borderRadius,
              padding: '10px 14px',
              color: colors.surface,
              cursor: 'pointer',
              fontSize: '18px'
            }}>←</button>
            <div>
              <h1 style={{ margin: 0, color: colors.surface, fontSize: '28px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="construction" size={22} />
                Construtora Suite
              </h1>
              <p style={{ margin: '6px 0 0 0', color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>Estoque vivo, reservas digitais e BI em um só lugar</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button 
              onClick={() => navigate('/empreendimento/novo')}
              style={{ 
                padding: '10px 18px', 
                borderRadius, 
                border: 'none', 
                background: `linear-gradient(135deg, #2ecc71 0%, ${colors.success} 100%)`,
                color: colors.surface, 
                cursor: 'pointer', 
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 12px rgba(46, 204, 113, 0.3)',
                transition: 'all 0.3s ease'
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
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="construction" size={16} />
                Novo Empreendimento
              </span>
            </button>
            <select value={period} onChange={(e) => setPeriod(e.target.value)} style={{
              padding: '10px 14px', borderRadius, border: 'none', fontWeight: '700'
            }}>
              {periodOptions.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            <button onClick={fetchOverview} style={{ padding: '10px 14px', borderRadius, border: 'none', background: 'rgba(255,255,255,0.16)', color: colors.surface, cursor: 'pointer', fontWeight: '700' }}>Atualizar</button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap', maxWidth: '1400px', marginInline: 'auto' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 18px',
                borderRadius,
                border: 'none',
                cursor: 'pointer',
                background: activeTab === tab.id ? colors.surface : 'rgba(255,255,255,0.12)',
                color: activeTab === tab.id ? colors.primary : colors.surface,
                fontWeight: '800',
                letterSpacing: '0.2px'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px 32px 24px', display: 'grid', gap: '20px' }}>
        {error && (
          <div style={{ background: '#fee', color: colors.error, padding: '12px 14px', borderRadius, border: '1px solid #f5c6cb' }}>
            {error}
          </div>
        )}
        {success && (
          <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '12px 14px', borderRadius, border: '1px solid #c8e6c9' }}>
            ✓ {success}
          </div>
        )}
        {loading && (
          <div style={{ color: colors.surface, textAlign: 'center', padding: spacing.md }}>Carregando dados...</div>
        )}

        {!loading && activeTab === 'estoque' && (
          <div style={{ background: colors.surface, borderRadius: '18px', padding: spacing.md, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h3 style={{ margin: 0, color: '#2c3e50', fontSize: '20px', fontWeight: '800' }}>Estoque Vivo</h3>
                <p style={{ margin: '6px 0 0 0', color: '#7f8c8d', fontSize: '14px' }}>Status em tempo real e reserva imediata</p>
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button 
                  onClick={() => navigate('/empreendimento/novo')}
                  style={{ padding: '12px 18px', borderRadius, border: 'none', background: `linear-gradient(135deg, #2ecc71 0%, ${colors.success} 100%)`, color: colors.surface, fontWeight: '800', cursor: 'pointer' }}
                >
                  + Novo Empreendimento
                </button>
                <button 
                  onClick={() => {
                    const empId = data.inventory[0]?.empreendimento || 'novo';
                    if (empId === 'novo') {
                      alert('Crie um empreendimento primeiro');
                      return;
                    }
                    navigate(`/empreendimento/${empId}/unidades`);
                  }}
                    style={{ padding: '12px 18px', borderRadius, border: 'none', background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`, color: colors.surface, fontWeight: '800', cursor: 'pointer' }}
                >
                  + Adicionar Unidades
                </button>
                <button style={{ padding: '12px 18px', borderRadius, border: 'none', background: `linear-gradient(135deg, ${colors.warning} 0%, ${colors.warning} 100%)`, color: colors.surface, fontWeight: '800', cursor: 'pointer' }}>
                  + Criar Campanha
                </button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              {data.inventory.map((u) => (
                <div key={u.id} style={{
                  border: '1px solid #ecf0f1', borderRadius: '14px', padding: spacing.sm, background: '#fdfdfd'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <strong style={{ color: colors.primary }}>{u.unidade}</strong>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius,
                      background: u.status === 'disponivel' ? '#2ecc71' : u.status === 'reservado' ? colors.warning : colors.error,
                      color: colors.surface,
                      fontSize: '12px',
                      fontWeight: '700'
                    }}>
                      {u.status}
                    </span>
                  </div>
                  <div style={{ color: '#2c3e50', fontWeight: '700', marginBottom: '4px' }}>{u.tipologia}</div>
                  <div style={{ color: '#7f8c8d', fontSize: '13px', marginBottom: '8px' }}>Vista {u.vista} • {u.andar}º • Torre {u.torre}</div>
                  <div style={{ color: colors.primary, fontSize: '18px', fontWeight: '800', marginBottom: '10px' }}>{formatCurrency(u.preco)}</div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => { setSelectedUnit(u); setShowReservaModal(true); }} style={{ flex: 1, padding: '10px', borderRadius, border: 'none', background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`, color: colors.surface, fontWeight: '700', cursor: 'pointer' }}>
                      Reservar
                    </button>
                    <button onClick={() => { setSelectedUnit(u); handleGerarProposta(); }} style={{ flex: 1, padding: '10px', borderRadius, border: '1px solid #dfe6e9', background: colors.surface, color: '#2c3e50', fontWeight: '700', cursor: 'pointer' }}>
                      Proposta
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && activeTab === 'pipeline' && (
          <div style={{ background: colors.surface, borderRadius: '18px', padding: spacing.md, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, color: '#2c3e50', fontSize: '20px', fontWeight: '800' }}>Pipeline por Empreendimento</h3>
              <button onClick={handlePipelineSave} disabled={savingPipeline} style={{ padding: '10px 14px', borderRadius, border: 'none', background: savingPipeline ? '#ccc' : `linear-gradient(135deg, ${colors.success} 0%, ${colors.success} 100%)`, color: colors.surface, fontWeight: '800', cursor: savingPipeline ? 'not-allowed' : 'pointer' }}>
                {savingPipeline ? 'Salvando...' : 'Salvar pipeline'}
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginTop: '12px' }}>
              {data.pipeline.map((c, idx) => (
                <div key={`${c.etapa}-${idx}`} style={{
                  borderRadius: '14px',
                  padding: spacing.sm,
                  background: 'linear-gradient(135deg, #f8f9fa 0%, #ecf0f1 100%)',
                  border: '1px solid #ecf0f1'
                }}>
                  <div style={{ color: '#7f8c8d', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' }}>{c.etapa}</div>
                  <div style={{ color: colors.primary, fontSize: '28px', fontWeight: '800' }}>{c.count}</div>
                  <div style={{ color: '#2c3e50', fontWeight: '700' }}>{formatCurrency(c.vgv * 100000)}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '18px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {data.campanhas.map((camp) => (
                <div key={camp.id} style={{ flex: '1 1 260px', borderRadius: '14px', padding: spacing.sm, border: '1px solid #ecf0f1', background: colors.surface, boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <strong style={{ color: '#2c3e50' }}>{camp.nome}</strong>
                    <span style={{ color: camp.status === 'ativa' ? '#2ecc71' : colors.warning, fontWeight: '700', fontSize: '12px' }}>{camp.status}</span>
                  </div>
                  <div style={{ color: '#7f8c8d', fontSize: '13px', marginBottom: '8px' }}>{camp.canal}</div>
                  <div style={{ display: 'flex', gap: '12px', color: '#2c3e50', fontWeight: '700', fontSize: '13px' }}>
                    <span>Budget {formatCurrency(camp.budget)}</span>
                    <span>Leads {camp.leads}</span>
                    <span>CPL {formatCurrency(camp.cpl)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && activeTab === 'simulador' && (
          <div style={{ background: colors.surface, borderRadius: '18px', padding: spacing.md, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', display: 'grid', gap: '16px' }}>
            <h3 style={{ margin: 0, color: '#2c3e50', fontSize: '20px', fontWeight: '800' }}>Simulador Corporativo</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#7f8c8d', fontSize: '13px' }}>Programa</label>
                <select value={simInputs.programa} onChange={(e) => setSimInputs((p) => ({ ...p, programa: e.target.value }))} style={{ width: '100%', padding: '12px', borderRadius, border: '1px solid #dfe6e9', fontWeight: '700' }}>
                  <option>MCMV/CVA</option>
                  <option>Apoio à Produção</option>
                  <option>SFH</option>
                  <option>SFI</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#7f8c8d', fontSize: '13px' }}>Entrada</label>
                <input type="number" value={simInputs.entrada} onChange={(e) => setSimInputs((p) => ({ ...p, entrada: Number(e.target.value) }))} style={{ width: '100%', padding: '12px', borderRadius, border: '1px solid #dfe6e9' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#7f8c8d', fontSize: '13px' }}>Prazo (meses)</label>
                <input type="number" value={simInputs.prazo} onChange={(e) => setSimInputs((p) => ({ ...p, prazo: Number(e.target.value) }))} style={{ width: '100%', padding: '12px', borderRadius, border: '1px solid #dfe6e9' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#7f8c8d', fontSize: '13px' }}>Subsídio</label>
                <input type="number" value={simInputs.subsidio} onChange={(e) => setSimInputs((p) => ({ ...p, subsidio: Number(e.target.value) }))} style={{ width: '100%', padding: '12px', borderRadius, border: '1px solid #dfe6e9' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#7f8c8d', fontSize: '13px' }}>Valor da unidade</label>
                <input type="number" value={simInputs.valorUnidade} onChange={(e) => setSimInputs((p) => ({ ...p, valorUnidade: Number(e.target.value) }))} style={{ width: '100%', padding: '12px', borderRadius, border: '1px solid #dfe6e9' }} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`, borderRadius: '14px', padding: spacing.sm, color: colors.surface }}>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>Parcela estimada</div>
                <div style={{ fontSize: '24px', fontWeight: '800' }}>{simResult ? formatCurrency(simResult.parcela) : '—'}</div>
                <div style={{ fontSize: '13px', opacity: 0.9 }}>Sistema PRICE • CET 8.3% a.a.</div>
              </div>
              <div style={{ background: `linear-gradient(135deg, #2ecc71 0%, ${colors.success} 100%)`, borderRadius: '14px', padding: spacing.sm, color: colors.surface }}>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>Valor financiado</div>
                <div style={{ fontSize: '24px', fontWeight: '800' }}>{simResult ? formatCurrency(simResult.valorFinanciado) : '—'}</div>
                <div style={{ fontSize: '13px', opacity: 0.9 }}>Entrada + subsídio aplicados</div>
              </div>
              <div style={{ background: `linear-gradient(135deg, ${colors.warning} 0%, ${colors.warning} 100%)`, borderRadius: '14px', padding: spacing.sm, color: colors.surface }}>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>Melhor programa</div>
                <div style={{ fontSize: '24px', fontWeight: '800' }}>{simResult ? simResult.programa : simInputs.programa}</div>
                <div style={{ fontSize: '13px', opacity: 0.9 }}>Subsídio sugerido {formatCurrency(simResult ? simResult.subsidioConsiderado : simInputs.subsidio)}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button onClick={handleSimular} style={{
                flex: 1,
                padding: '14px',
                borderRadius,
                border: 'none',
                background: 'linear-gradient(135deg, #8e44ad 0%, #9b59b6 100%)',
                color: colors.surface,
                fontWeight: '800',
                cursor: 'pointer'
              }}>
                Gerar Simulação
              </button>
              <button onClick={handleGerarProposta} style={{
                padding: '14px',
                borderRadius,
                border: '1px solid #dfe6e9',
                background: colors.surface,
                color: '#2c3e50',
                fontWeight: '800',
                cursor: 'pointer'
              }}>
                Gerar Proposta com Tabela Selecionada
              </button>
            </div>
          </div>
        )}

        {!loading && activeTab === 'reservas' && (
          <div style={{ background: colors.surface, borderRadius: '18px', padding: spacing.md, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
            <h3 style={{ margin: 0, color: '#2c3e50', fontSize: '20px', fontWeight: '800', marginBottom: '14px' }}>Reservas e Dossiês</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 10px' }}>
                <thead>
                  <tr>
                    {['Unidade','Cliente','Status','Expira','Documentos'].map((h) => (
                      <th key={h} style={{ textAlign: 'left', color: '#7f8c8d', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', padding: '8px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.reservas.map((r) => (
                    <tr key={r.id} style={{ background: 'linear-gradient(135deg, #f8f9fa 0%, #ecf0f1 100%)' }}>
                      <td style={{ padding: '12px 8px', fontWeight: '700', color: '#2c3e50' }}>{r.unidade}</td>
                      <td style={{ padding: '12px 8px', color: '#2c3e50' }}>{r.cliente}</td>
                      <td style={{ padding: '12px 8px', color: '#2c3e50' }}>{r.status}</td>
                      <td style={{ padding: '12px 8px', color: colors.warning, fontWeight: '700' }}>{r.expira}</td>
                      <td style={{ padding: '12px 8px', color: '#2c3e50' }}>{r.documentos}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && activeTab === 'materiais' && (
          <div style={{ background: colors.surface, borderRadius: '18px', padding: spacing.md, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ margin: 0, color: '#2c3e50', fontSize: '20px', fontWeight: '800' }}>Materiais de Venda</h3>
              <button onClick={handleUploadMaterial} disabled={uploadingMaterial} style={{ padding: '10px 16px', borderRadius, border: '1px solid #dfe6e9', background: uploadingMaterial ? colors.border : colors.surface, cursor: uploadingMaterial ? 'not-allowed' : 'pointer', fontWeight: '700' }}>{uploadingMaterial ? 'Enviando...' : 'Upload'}</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              {data.materiais.map((m) => (
                <div key={m.id} style={{ border: '1px solid #ecf0f1', borderRadius, padding: '14px', background: '#fdfdfd' }}>
                  <div style={{ color: '#7f8c8d', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '6px' }}>{m.tipo}</div>
                  <div style={{ color: '#2c3e50', fontWeight: '700', marginBottom: '4px' }}>{m.nome}</div>
                  <div style={{ color: '#7f8c8d', fontSize: '13px' }}>Versão {m.versao} • {m.tamanho}</div>
                  <div style={{ marginTop: '10px', display: 'flex', gap: '8px' }}>
                    <button style={{ flex: 1, padding: '10px', borderRadius, border: 'none', background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`, color: colors.surface, fontWeight: '700', cursor: 'pointer' }}>Copiar link</button>
                    <button style={{ flex: 1, padding: '10px', borderRadius, border: '1px solid #dfe6e9', background: colors.surface, color: '#2c3e50', fontWeight: '700', cursor: 'pointer' }}>Download</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && activeTab === 'bi' && (
          <div style={{ background: colors.surface, borderRadius: '18px', padding: spacing.md, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
            <h3 style={{ margin: 0, color: '#2c3e50', fontSize: '20px', fontWeight: '800', marginBottom: '14px' }}>BI Vendas e VGV</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '12px' }}>
              <div style={{ background: `linear-gradient(135deg, #2ecc71 0%, ${colors.success} 100%)`, borderRadius: '14px', padding: spacing.sm, color: colors.surface }}>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>VGV Acumulado</div>
                <div style={{ fontSize: '26px', fontWeight: '800' }}>{formatCurrency(data.bi.vgvTotal)}</div>
                <div style={{ fontSize: '13px', opacity: 0.9 }}>Meta {formatCurrency(data.bi.vgvMeta)}</div>
              </div>
              <div style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`, borderRadius: '14px', padding: spacing.sm, color: colors.surface }}>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>VSO (meses)</div>
                <div style={{ fontSize: '26px', fontWeight: '800' }}>{data.bi.vso} m</div>
                <div style={{ fontSize: '13px', opacity: 0.9 }}>Absorção {data.bi.absorcao}%</div>
              </div>
              <div style={{ background: `linear-gradient(135deg, ${colors.warning} 0%, ${colors.warning} 100%)`, borderRadius: '14px', padding: spacing.sm, color: colors.surface }}>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>CAC Médio</div>
                <div style={{ fontSize: '26px', fontWeight: '800' }}>{formatCurrency(data.bi.cac)}</div>
                <div style={{ fontSize: '13px', opacity: 0.9 }}>Por lead convertido</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
              {(data.bi.canaisTop || []).map((c, idx) => (
                <div key={`${c.canal}-${idx}`} style={{ borderRadius: '14px', padding: '14px', border: '1px solid #ecf0f1', background: '#fdfdfd' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <strong style={{ color: '#2c3e50' }}>{c.canal}</strong>
                    <span style={{ color: '#7f8c8d', fontSize: '12px' }}>CPL {formatCurrency(c.cpl)}</span>
                  </div>
                  <div style={{ color: colors.primary, fontWeight: '800', fontSize: '18px' }}>{formatCurrency(c.vgv)}</div>
                  <div style={{ color: '#7f8c8d', fontSize: '13px' }}>{c.leads} leads • ROI alto</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showReservaModal && selectedUnit && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: spacing.md }}>
          <div style={{ background: colors.surface, padding: spacing.md, borderRadius: '14px', maxWidth: '480px', width: '100%', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', display: 'grid', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: '#2c3e50' }}>Reservar {selectedUnit.unidade}</h3>
              <button onClick={() => setShowReservaModal(false)} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', color: '#7f8c8d', fontSize: '13px' }}>Cliente</label>
              <input value={reservaForm.cliente} onChange={(e) => setReservaForm((p) => ({ ...p, cliente: e.target.value }))} placeholder="Nome do cliente" style={{ width: '100%', padding: '12px', borderRadius, border: '1px solid #dfe6e9' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', color: '#7f8c8d', fontSize: '13px' }}>Documentos</label>
              <select value={reservaForm.documentos} onChange={(e) => setReservaForm((p) => ({ ...p, documentos: e.target.value }))} style={{ width: '100%', padding: '12px', borderRadius, border: '1px solid #dfe6e9' }}>
                <option>Completo</option>
                <option>Parcial</option>
                <option>Pendente</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', color: '#7f8c8d', fontSize: '13px' }}>Status</label>
              <select value={reservaForm.status} onChange={(e) => setReservaForm((p) => ({ ...p, status: e.target.value }))} style={{ width: '100%', padding: '12px', borderRadius, border: '1px solid #dfe6e9' }}>
                <option>Reservado</option>
                <option>Proposta</option>
                <option>Dossiê</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button onClick={handleReservaSubmit} style={{ flex: 1, padding: '12px', borderRadius, border: 'none', background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`, color: colors.surface, fontWeight: '800', cursor: 'pointer' }}>Confirmar reserva</button>
              <button onClick={() => setShowReservaModal(false)} style={{ padding: '12px', borderRadius, border: '1px solid #dfe6e9', background: colors.surface, color: '#2c3e50', fontWeight: '700', cursor: 'pointer' }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnterpriseSuiteScreen;

