import React, { useEffect, useState } from 'react';
import { getApiBaseUrl } from '../config/api.config';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';

const CONSENT_STORAGE_KEY = 'privacyConsent';
const requestTypes = [
  { value: 'access', label: 'Acesso/relatório de dados' },
  { value: 'portability', label: 'Portabilidade' },
  { value: 'erasure', label: 'Eliminação/anonimização' },
  { value: 'correction', label: 'Correção' },
  { value: 'restriction', label: 'Restrição/oposição' },
  { value: 'marketingOptOut', label: 'Opt-out de marketing' },
];

const PrivacyCenterScreen = () => {
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [requestType, setRequestType] = useState('access');
  const [details, setDetails] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      setAnalytics(Boolean(parsed?.preferences?.analytics));
      setMarketing(Boolean(parsed?.preferences?.marketing));
    } catch (_err) {
      // ignore
    }
  }, []);

  const persist = async () => {
    setSaving(true);
    setMessage('');
    const payload = {
      policyVersion: '1.0.0',
      termsVersion: '1.0.0',
      preferences: { analytics, marketing },
      source: 'web'
    };

    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({
      ...payload,
      acceptedAt: new Date().toISOString()
    }));

    const token = localStorage.getItem('token');
    if (!token) {
      setMessage('Preferências salvas localmente. Faça login para registrar no servidor.');
      setSaving(false);
      return;
    }

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/privacy/consents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Erro ao salvar preferências');
      setMessage('Preferências atualizadas.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const sendRequest = async () => {
    setSending(true);
    setRequestMessage('');
    const token = localStorage.getItem('token');
    if (!token) {
      setRequestMessage('É necessário estar autenticado para enviar solicitações.');
      setSending(false);
      return;
    }

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/privacy/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ type: requestType, details: { details } })
      });
      if (!res.ok) throw new Error('Erro ao enviar solicitação');
      setRequestMessage('Solicitação registrada. Acompanhe por email ou suporte.');
      setDetails('');
    } catch (err) {
      setRequestMessage(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Centro de Privacidade</h2>
        <p style={styles.text}>Gerencie consentimentos e exerça seus direitos como titular de dados.</p>

        <section style={styles.section}>
          <h3 style={styles.subtitle}>Preferências de consentimento</h3>
          <div style={styles.toggleRow}>
            <span>Necessário</span>
            <span style={styles.badge}>Sempre ativo</span>
          </div>
          <label style={styles.toggleRow}>
            <span>Analytics</span>
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />
          </label>
          <label style={styles.toggleRow}>
            <span>Marketing</span>
            <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
          </label>
          <button style={styles.buttonPrimary} onClick={persist} disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar preferências'}
          </button>
          {message && <p style={styles.feedback}>{message}</p>}
        </section>

        <section style={styles.section}>
          <h3 style={styles.subtitle}>Solicitações de direitos do titular</h3>
          <div style={styles.field}>
            <label style={styles.label}>Tipo de solicitação</label>
            <select style={styles.select} value={requestType} onChange={(e) => setRequestType(e.target.value)}>
              {requestTypes.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Detalhes adicionais</label>
            <textarea
              style={styles.textarea}
              rows={4}
              placeholder="Descreva seu pedido (por exemplo, quais dados deseja acessar ou eliminar)."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </div>
          <button style={styles.buttonSecondary} onClick={sendRequest} disabled={sending}>
            {sending ? 'Enviando...' : 'Enviar solicitação'}
          </button>
          {requestMessage && <p style={styles.feedback}>{requestMessage}</p>}
        </section>

        <section style={styles.section}>
          <h3 style={styles.subtitle}>Contato do DPO/Encarregado</h3>
          <p style={styles.text}>privacy@corretorpro.com</p>
        </section>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    background: `linear-gradient(135deg, #0f2744 0%, #1a4d8f 50%, ${colors.primary} 100%)`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 16px'
  },
  card: {
    maxWidth: 960,
    width: '100%',
    background: colors.surface,
    borderRadius: 16,
    padding: 24,
    boxShadow: '0 20px 50px rgba(0,0,0,0.25)'
  },
  title: { margin: 0, color: '#0f2744' },
  subtitle: { margin: '12px 0 8px 0', color: '#0f2744' },
  text: { margin: '6px 0 12px 0', color: '#1f2a44' },
  section: { marginTop: 18, paddingTop: 12, borderTop: '1px solid #e5e7eb' },
  toggleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', fontWeight: 600 },
  badge: { background: '#e5e7eb', borderRadius: 12, padding: '4px 10px', fontSize: 12 },
  buttonPrimary: {
    marginTop: 10,
    background: '#0c5adb',
    color: colors.surface,
    border: 'none',
    borderRadius: 10,
    padding: '10px 14px',
    cursor: 'pointer',
    fontWeight: 700
  },
  buttonSecondary: {
    marginTop: 10,
    background: '#1f2a44',
    color: colors.surface,
    border: 'none',
    borderRadius: 10,
    padding: '10px 14px',
    cursor: 'pointer',
    fontWeight: 700
  },
  feedback: { marginTop: 8, color: '#0f2744', fontWeight: 600 },
  field: { display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 },
  label: { fontWeight: 600, color: '#1f2a44' },
  select: { padding: 10, borderRadius: 10, border: '1px solid #d1d5db', fontSize: 14 },
  textarea: { padding: 10, borderRadius: 10, border: '1px solid #d1d5db', fontSize: 14, resize: 'vertical' }
};

export default PrivacyCenterScreen;

