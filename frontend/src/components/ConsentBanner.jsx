import React, { useEffect, useState } from 'react';
import { getApiBaseUrl } from '../config/api.config';

const CONSENT_STORAGE_KEY = 'privacyConsent';

const ConsentBanner = () => {
  const [visible, setVisible] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setAnalytics(Boolean(parsed?.preferences?.analytics));
        setMarketing(Boolean(parsed?.preferences?.marketing));
        setVisible(false);
        return;
      } catch (_err) {
        // if parsing fails, fall through to show banner
      }
    }
    setVisible(true);
  }, []);

  const persist = async (prefs) => {
    const payload = {
      policyVersion: '1.0.0',
      termsVersion: '1.0.0',
      preferences: prefs,
      source: 'web'
    };
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({
      ...payload,
      acceptedAt: new Date().toISOString()
    }));

    const token = localStorage.getItem('token');
    if (!token) {
      setFeedback('Preferências salvas localmente. Faça login para registrar no servidor.');
      return;
    }

    setLoading(true);
    setFeedback('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/privacy/consents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error('Erro ao registrar consentimento');
      }
      setFeedback('Preferências registradas.');
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptAll = async () => {
    setAnalytics(true);
    setMarketing(true);
    await persist({ analytics: true, marketing: true });
    setVisible(false);
  };

  const handleSave = async () => {
    await persist({ analytics, marketing });
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div>
          <h3 style={styles.title}>Privacidade e cookies</h3>
          <p style={styles.text}>
            Usamos dados necessários para operar o produto. Ative analytics e marketing se desejar ajudar a melhorar e receber comunicações.
          </p>
          <div style={styles.options}>
            <label style={styles.label}>
              <input type="checkbox" checked disabled /> Necessário (sempre ativo)
            </label>
            <label style={styles.label}>
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> Analytics
            </label>
            <label style={styles.label}>
              <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /> Marketing
            </label>
          </div>
          {feedback && <p style={styles.feedback}>{feedback}</p>}
        </div>
        <div style={styles.actions}>
          <button style={{ ...styles.button, background: '#0c5adb' }} onClick={handleAcceptAll} disabled={loading}>
            Aceitar tudo
          </button>
          <button style={{ ...styles.button, background: '#1f2a44' }} onClick={handleSave} disabled={loading}>
            Salvar preferências
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    position: 'fixed',
    bottom: 16,
    left: 16,
    right: 16,
    zIndex: 1000,
    display: 'flex',
    justifyContent: 'center'
  },
  content: {
    maxWidth: 960,
    width: '100%',
    background: '#0f1a2e',
    color: 'white',
    borderRadius: 12,
    padding: 20,
    boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
    display: 'flex',
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center'
  },
  title: { margin: '0 0 8px 0' },
  text: { margin: 0, lineHeight: 1.4 },
  options: { display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap' },
  label: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 14 },
  actions: { display: 'flex', gap: 10, flexShrink: 0 },
  button: {
    border: 'none',
    color: 'white',
    padding: '10px 16px',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 600
  },
  feedback: { marginTop: 8, fontSize: 12, color: '#9ad5ff' }
};

export default ConsentBanner;

