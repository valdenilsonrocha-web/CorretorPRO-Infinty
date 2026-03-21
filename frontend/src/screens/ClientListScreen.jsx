import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LeadScoreBadge from '../components/LeadScoreBadge';
import { getApiBaseUrl } from '../config/api.config';
import { translateError } from '../utils/errorTranslator';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';
const ClientListScreen = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const [importing, setImporting] = useState(false);
  const templateCsv = 'nome,telefone,email,status,precoMinimo,precoMaximo,bairros\nMaria Silva,(11)99999-9999,maria@email.com,Novo,400000,700000,Moema;Brooklin\nCarlos Lima,(21)98888-8888,carlao@mail.com,Qualificação,300000,550000,Barra;Recreio';
  const navigate = useNavigate();

  const fetchClients = async () => {
    try {
      setError('');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      
      const res = await fetch(`${getApiBaseUrl()}/api/clients?limit=100`, {
        signal: controller.signal
      });
      if (!res.ok) {
        throw new Error('Falha ao buscar clientes');
      }
      const data = await res.json();
      const normalized = Array.isArray(data.data) ? data.data.map((c) => ({ ...c, id: c._id || c.id })) : [];
      setClients(normalized);
      clearTimeout(timeout);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(translateError(err) || 'Erro ao carregar clientes');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const parseCSV = (text) => {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return [];
    const headers = lines[0].split(',').map((h) => h.trim());
    return lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx];
      });
      return obj;
    });
  };

  const toClientPayload = (row) => {
    if (!row) return null;
    const neighborhoods = (row.neighborhoods || row.bairros || '').split(';').map((v) => v.trim()).filter(Boolean);
    const tags = (row.tags || '').split(';').map((v) => v.trim()).filter(Boolean);
    const minPrice = row.minPrice || row.precoMin || row.valorMin;
    const maxPrice = row.maxPrice || row.precoMax || row.valorMax;
    return {
      name: row.name || row.nome,
      phone: row.phone || row.telefone,
      email: row.email,
      status: row.status || 'Novo',
      financial: {
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
      },
      preferences: {
        neighborhoods,
        propertyTypes: (row.propertyTypes || row.tipo || '').split(';').map((v) => v.trim()).filter(Boolean)
      },
      tags,
      notes: row.notes || row.observacoes || ''
    };
  };

  const downloadTemplate = () => {
    const blob = new Blob([templateCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'clientes-modelo.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result?.toString() || '';
      setImportText(text);
      setImportError('');
      setImportSuccess('');
    };
    reader.onerror = () => setImportError('Não foi possível ler o arquivo.');
    reader.readAsText(file, 'utf-8');
  };

  const handleImport = async () => {
    setImportError('');
    setImportSuccess('');
    setImporting(true);
    try {
      let rows = [];
      const text = importText.trim();
      if (text.startsWith('[')) {
        rows = JSON.parse(text);
      } else {
        rows = parseCSV(text);
      }
      const clientsPayload = Array.isArray(rows) ? rows.map(toClientPayload).filter((c) => c && c.name && c.phone) : [];
      if (clientsPayload.length === 0) {
        throw new Error('Nenhum cliente válido encontrado (nome e telefone obrigatórios).');
      }
      const res = await fetch(`${getApiBaseUrl()}/api/clients/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clients: clientsPayload })
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || 'Falha ao importar clientes');
      }
      setImportSuccess('Importação concluída.');
      setImportText('');
      fetchClients();
    } catch (err) {
      setImportError(translateError(err) || 'Erro ao importar');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: colors.background,
      fontFamily: typography.fontFamily,
    }}>
      {/* Header */}
      <header style={{ 
        background: colors.primary, 
        color: colors.surface, 
        padding: spacing.md, 
        boxShadow: shadows.card,
        borderRadius: '0 0 12px 12px',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: colors.surface, fontSize: '18px', cursor: 'pointer', fontWeight: 600 }}>← Voltar</button>
          <h1 style={{ margin: 0, flex: 1, textAlign: 'center', ...typography.headline2, color: colors.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <MonoIcon name="team" size={18} />
            Meus Clientes
          </h1>
          <button onClick={() => window.location.href = '/login'} style={{ padding: spacing.sm, background: 'rgba(255,255,255,0.2)', color: colors.surface, border: `1px solid ${colors.surface}`, borderRadius, cursor: 'pointer', fontWeight: 600 }}>Sair</button>
        </div>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: `${spacing.lg} ${spacing.md}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: spacing.md, alignItems: 'center' }}>
          <h2 style={{ margin: 0, color: colors.textMain, ...typography.headline3 }}>Lista de Clientes</h2>
          <button
            onClick={() => navigate('/clients/new')}
            style={{ 
              padding: `12px 24px`, 
              background: colors.primary, 
              color: colors.surface, 
              border: 'none', 
              borderRadius, 
              cursor: 'pointer', 
              fontWeight: 600,
              boxShadow: shadows.card,
              transition: transitions.base,
            }}
            onMouseEnter={(e) => {
              e.target.style.background = colors.primaryDark;
              e.target.style.boxShadow = shadows.cardHover;
            }}
            onMouseLeave={(e) => {
              e.target.style.background = colors.primary;
              e.target.style.boxShadow = shadows.card;
            }}
          >
            + Novo Cliente
          </button>
        </div>

        <div style={{ display: 'flex', gap: spacing.sm, marginBottom: spacing.md, flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowImportModal(true)}
            style={{ 
              padding: `12px 24px`, 
              background: colors.success, 
              color: colors.surface, 
              border: 'none', 
              borderRadius, 
              cursor: 'pointer', 
              fontWeight: 600,
              boxShadow: shadows.card,
              transition: transitions.base,
            }}
            onMouseEnter={(e) => {
              e.target.style.background = colors.successDark;
              e.target.style.boxShadow = shadows.cardHover;
            }}
            onMouseLeave={(e) => {
              e.target.style.background = colors.success;
              e.target.style.boxShadow = shadows.card;
            }}
          >
            ⇪ Importar lista
          </button>
          <span style={{ color: colors.textSecondary, fontSize: typography.body2.fontSize, alignSelf: 'center' }}>CSV (cabeçalhos: nome, telefone, email, status, precoMinimo, precoMaximo, bairros) ou JSON array</span>
        </div>

        {error && (
          <div style={{ 
            background: colors.errorLight, 
            color: colors.error, 
            padding: `${spacing.sm} ${spacing.md}`, 
            borderRadius, 
            marginBottom: spacing.md,
            border: `1px solid ${colors.error}`,
          }}>
            {error}
          </div>
        )}
        {loading && (
          <div style={{ padding: spacing.md, textAlign: 'center', color: colors.textSecondary }}>Carregando clientes...</div>
        )}

        <div style={{ 
          background: colors.surface, 
          borderRadius, 
          boxShadow: shadows.card, 
          overflow: 'hidden',
          border: `1px solid ${colors.border}`,
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: colors.background, borderBottom: `2px solid ${colors.border}` }}>
                <th style={{ padding: spacing.md, textAlign: 'left', fontWeight: 600, color: colors.textMain, ...typography.body2 }}>Nome</th>
                <th style={{ padding: spacing.md, textAlign: 'left', fontWeight: 600, color: colors.textMain, ...typography.body2 }}>Status</th>
                <th style={{ padding: spacing.md, textAlign: 'left', fontWeight: 600, color: colors.textMain, ...typography.body2 }}>Score IA</th>
                <th style={{ padding: spacing.md, textAlign: 'left', fontWeight: 600, color: colors.textMain, ...typography.body2 }}>Faixa</th>
                <th style={{ padding: spacing.md, textAlign: 'left', fontWeight: 600, color: colors.textMain, ...typography.body2 }}>Bairros</th>
                <th style={{ padding: spacing.md, textAlign: 'center', fontWeight: 600, color: colors.textMain, ...typography.body2 }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {clients.length === 0 && !loading ? (
                <tr>
                  <td colSpan="6" style={{ padding: spacing.lg, textAlign: 'center', color: colors.textSecondary }}>
                    Nenhum cliente cadastrado ainda.
                  </td>
                </tr>
              ) : (
                clients.map(client => (
                  <tr 
                    key={client.id} 
                    style={{ 
                      borderBottom: `1px solid ${colors.border}`, 
                      transition: transitions.base,
                    }} 
                    onMouseEnter={(e) => e.currentTarget.style.background = colors.background}
                    onMouseLeave={(e) => e.currentTarget.style.background = colors.surface}
                  >
                    <td style={{ padding: spacing.md }}>
                      <Link 
                        to={`/client/${client.id}`} 
                        style={{ fontWeight: 600, color: colors.primary, textDecoration: 'none', transition: transitions.base }}
                        onMouseEnter={(e) => e.target.style.color = colors.primaryDark}
                        onMouseLeave={(e) => e.target.style.color = colors.primary}
                      >
                        {client.name || 'Sem nome'}
                      </Link>
                    </td>
                    <td style={{ padding: '15px', color: colors.textSecondary }}>{client.status || 'Novo'}</td>
                    <td style={{ padding: '15px' }}>
                      <LeadScoreBadge score={client.leadScore || 0} />
                    </td>
                    <td style={{ padding: '15px', color: colors.textSecondary }}>
                      {client.financial?.minPrice || client.financial?.maxPrice ? `R$ ${client.financial.minPrice || 0} - R$ ${client.financial.maxPrice || 0}` : '—'}
                    </td>
                    <td style={{ padding: '15px', color: colors.textSecondary, maxWidth: '220px' }}>
                      {(client.preferences?.neighborhoods || []).slice(0, 3).join(', ') || '—'}
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <button style={{ marginRight: '8px', padding: '6px 10px', background: '#e3f2fd', border: `1px solid ${colors.primary}`, borderRadius: '4px', cursor: 'pointer' }}>Ligar</button>
                      <button style={{ padding: '6px 10px', background: '#e3f2fd', border: `1px solid ${colors.primary}`, borderRadius: '4px', cursor: 'pointer' }}>Email</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {showImportModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: spacing.md
        }}>
          <div style={{ background: colors.surface, padding: spacing.md, borderRadius, maxWidth: '720px', width: '100%', boxShadow: '0 8px 24px rgba(0,0,0,0.15)', display: 'grid', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>Importar clientes</h3>
              <button onClick={() => { setShowImportModal(false); setImportError(''); setImportSuccess(''); }} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}>✕</button>
            </div>
            <p style={{ margin: 0, color: '#555', fontSize: '14px' }}>
              Cole CSV com cabeçalhos (nome, telefone, email, status, precoMinimo, precoMaximo, bairros) ou JSON array de objetos. Bairros separados por ponto e vírgula.
            </p>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={downloadTemplate}
                style={{ padding: '8px 12px', background: colors.primary, color: colors.surface, border: 'none', borderRadius, cursor: 'pointer', fontWeight: '600' }}
              >
                ⬇️ Baixar modelo CSV
              </button>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 12px', borderRadius, border: '1px solid #ccc', cursor: 'pointer', background: '#f8f9fa' }}>
                📂 Selecionar arquivo
                <input type="file" accept=".csv,application/json,text/csv" style={{ display: 'none' }} onChange={(e) => handleFileUpload(e.target.files?.[0])} />
              </label>
              <span style={{ color: '#777', fontSize: '13px' }}>Suporta .csv ou .json</span>
            </div>

            {importError && (
              <div style={{ background: '#fee', color: colors.error, padding: '10px 12px', borderRadius }}>{importError}</div>
            )}
            {importSuccess && (
              <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '10px 12px', borderRadius }}>✓ {importSuccess}</div>
            )}

            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={`nome,telefone,email,status,precoMinimo,precoMaximo,bairros\nMaria,(11)99999-9999,maria@email.com,Novo,400000,700000,Moema;Brooklin`}
              style={{ width: '100%', minHeight: '220px', borderRadius, border: `1px solid ${colors.border}`, padding: '12px', fontFamily: 'monospace' }}
            />

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleImport}
                disabled={importing}
                style={{ padding: '12px', background: importing ? '#ccc' : colors.success, color: colors.surface, border: 'none', borderRadius, cursor: importing ? 'not-allowed' : 'pointer', fontWeight: '700', flex: 1 }}
              >
                {importing ? 'Importando...' : 'Importar agora'}
              </button>
              <button
                onClick={() => { setShowImportModal(false); setImportError(''); setImportSuccess(''); }}
                style={{ padding: '12px', background: colors.border, color: colors.textMain, border: 'none', borderRadius, cursor: 'pointer', fontWeight: '700' }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientListScreen;
