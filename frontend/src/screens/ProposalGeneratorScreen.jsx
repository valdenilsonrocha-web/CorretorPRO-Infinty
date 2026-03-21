import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
import MonoIcon from '../components/MonoIcon';

const ProposalGeneratorScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [generatedProposal, setGeneratedProposal] = useState(null);

  const [formData, setFormData] = useState({
    // Cliente
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    clientCPF: '',
    
    // Imóvel
    propertyTitle: '',
    propertyAddress: '',
    propertyPrice: '',
    propertyDescription: '',
    propertyFeatures: [],
    
    // Financeiro
    downPayment: '',
    financingMonths: 360,
    interestRate: 10.5,
    subsidio: 0,
    
    // Condições
    validUntil: '',
    observations: '',
    template: 'professional'
  });

  useEffect(() => {
    // Pre-preencher com dados da navegação
    if (location.state) {
      setFormData(prev => ({
        ...prev,
        ...location.state
      }));
    }
  }, [location.state]);

  const templates = [
    {
      id: 'professional',
      name: 'Profissional',
      icon: 'handshake',
      description: 'Visual clean e corporativo',
      color: '#1a4d8f'
    },
    {
      id: 'luxury',
      name: 'Luxo',
      icon: 'trophy',
      description: 'Elegante e sofisticado',
      color: '#8b5cf6'
    },
    {
      id: 'modern',
      name: 'Moderno',
      icon: 'palette',
      description: 'Design contemporâneo',
      color: '#10b981'
    },
    {
      id: 'simple',
      name: 'Simples',
      icon: 'file',
      description: 'Direto ao ponto',
      color: '#64748b'
    }
  ];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const calculateFinancing = () => {
    const price = parseFloat(formData.propertyPrice) || 0;
    const down = parseFloat(formData.downPayment) || 0;
    const months = parseInt(formData.financingMonths) || 360;
    const rate = parseFloat(formData.interestRate) || 10.5;
    const subsidio = parseFloat(formData.subsidio) || 0;

    const financed = price - down - subsidio;
    const monthlyRate = rate / 12 / 100;

    // Sistema PRICE
    const payment = financed * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    const totalPaid = payment * months;
    const totalInterest = totalPaid - financed;

    return {
      financedAmount: financed,
      monthlyPayment: payment,
      totalInterest: totalInterest,
      totalAmount: totalPaid + down + subsidio
    };
  };

  const generateProposal = () => {
    setLoading(true);
    
    setTimeout(() => {
      const financing = calculateFinancing();
      const selectedTemplate = templates.find(t => t.id === formData.template);
      
      setGeneratedProposal({
        ...formData,
        financing,
        template: selectedTemplate,
        generatedAt: new Date().toISOString(),
        proposalNumber: `PROP-${Date.now()}`
      });
      
      setLoading(false);
      setStep(4);
    }, 2000);
  };

  const downloadPDF = () => {
    alert('Funcionalidade de download de PDF será implementada em breve!\n\nPor enquanto, você pode usar Ctrl+P para imprimir a proposta.');
  };

  const sendEmail = () => {
    alert('Funcionalidade de envio por email será implementada em breve!');
  };

  const renderStep1 = () => (
    <div style={{ display: 'grid', gap: '20px' }}>
      <h2 style={{ margin: 0, color: colors.textMain, fontSize: '22px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <MonoIcon name="user" size={18} />
        Dados do Cliente
      </h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Nome Completo *
          </label>
          <input
            type="text"
            value={formData.clientName}
            onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
            placeholder="Ex: João Silva"
            required
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            CPF *
          </label>
          <input
            type="text"
            value={formData.clientCPF}
            onChange={(e) => setFormData({ ...formData, clientCPF: e.target.value })}
            placeholder="000.000.000-00"
            required
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Email *
          </label>
          <input
            type="email"
            value={formData.clientEmail}
            onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
            placeholder="email@exemplo.com"
            required
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Telefone *
          </label>
          <input
            type="tel"
            value={formData.clientPhone}
            onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
            placeholder="(11) 99999-9999"
            required
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
        </div>
      </div>

      <button
        onClick={() => setStep(2)}
        disabled={!formData.clientName || !formData.clientEmail || !formData.clientPhone}
        style={{
          marginTop: spacing.md,
          padding: '14px 24px',
          background: formData.clientName && formData.clientEmail && formData.clientPhone
            ? `linear-gradient(135deg, #1a4d8f 0%, ${colors.primary} 100%)`
            : '#ccc',
          color: colors.surface,
          border: 'none',
          borderRadius,
          fontSize: '16px',
          fontWeight: '700',
          cursor: formData.clientName && formData.clientEmail && formData.clientPhone ? 'pointer' : 'not-allowed'
        }}
      >
        Próximo: Dados do Imóvel →
      </button>
    </div>
  );

  const renderStep2 = () => (
    <div style={{ display: 'grid', gap: '20px' }}>
      <h2 style={{ margin: 0, color: colors.textMain, fontSize: '22px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <MonoIcon name="home" size={18} />
        Dados do Imóvel
      </h2>
      
      <div style={{ display: 'grid', gap: '15px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Título do Imóvel *
          </label>
          <input
            type="text"
            value={formData.propertyTitle}
            onChange={(e) => setFormData({ ...formData, propertyTitle: e.target.value })}
            placeholder="Ex: Apartamento 3 quartos no Leblon"
            required
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Endereço Completo *
          </label>
          <input
            type="text"
            value={formData.propertyAddress}
            onChange={(e) => setFormData({ ...formData, propertyAddress: e.target.value })}
            placeholder="Rua, número, bairro, cidade"
            required
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Valor do Imóvel *
          </label>
          <input
            type="number"
            value={formData.propertyPrice}
            onChange={(e) => setFormData({ ...formData, propertyPrice: e.target.value })}
            placeholder="500000"
            required
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
          {formData.propertyPrice && (
            <span style={{ fontSize: '13px', color: colors.textSecondary, marginTop: '4px', display: 'block' }}>
              {formatCurrency(parseFloat(formData.propertyPrice))}
            </span>
          )}
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Descrição do Imóvel
          </label>
          <textarea
            value={formData.propertyDescription}
            onChange={(e) => setFormData({ ...formData, propertyDescription: e.target.value })}
            placeholder="Descreva as principais características..."
            rows={4}
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px',
              resize: 'vertical'
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginTop: spacing.md }}>
        <button
          onClick={() => setStep(1)}
          style={{
            padding: '14px 24px',
            background: colors.surface,
            color: '#1a4d8f',
            border: '2px solid #1a4d8f',
            borderRadius,
            fontSize: '16px',
            fontWeight: '700',
            cursor: 'pointer'
          }}
        >
          ← Voltar
        </button>
        <button
          onClick={() => setStep(3)}
          disabled={!formData.propertyTitle || !formData.propertyAddress || !formData.propertyPrice}
          style={{
            flex: 1,
            padding: '14px 24px',
            background: formData.propertyTitle && formData.propertyAddress && formData.propertyPrice
              ? `linear-gradient(135deg, #1a4d8f 0%, ${colors.primary} 100%)`
              : '#ccc',
            color: colors.surface,
            border: 'none',
            borderRadius,
            fontSize: '16px',
            fontWeight: '700',
            cursor: formData.propertyTitle && formData.propertyAddress && formData.propertyPrice ? 'pointer' : 'not-allowed'
          }}
        >
          Próximo: Condições Financeiras →
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div style={{ display: 'grid', gap: '20px' }}>
      <h2 style={{ margin: 0, color: colors.textMain, fontSize: '22px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <MonoIcon name="money" size={18} />
        Condições Financeiras e Template
      </h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Valor de Entrada *
          </label>
          <input
            type="number"
            value={formData.downPayment}
            onChange={(e) => setFormData({ ...formData, downPayment: e.target.value })}
            placeholder="100000"
            required
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Subsídio
          </label>
          <input
            type="number"
            value={formData.subsidio}
            onChange={(e) => setFormData({ ...formData, subsidio: e.target.value })}
            placeholder="0"
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Prazo (meses)
          </label>
          <input
            type="number"
            value={formData.financingMonths}
            onChange={(e) => setFormData({ ...formData, financingMonths: e.target.value })}
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Taxa de Juros (% a.a.)
          </label>
          <input
            type="number"
            step="0.1"
            value={formData.interestRate}
            onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
        </div>

        <div style={{ gridColumn: 'span 2' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: colors.textMain }}>
            Válida até
          </label>
          <input
            type="date"
            value={formData.validUntil}
            onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
            style={{
              width: '100%',
              padding: '12px',
              border: `2px solid ${colors.border}`,
              borderRadius,
              fontSize: '14px'
            }}
          />
        </div>
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', color: colors.textMain, fontSize: '16px' }}>
          Escolha o Template
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          {templates.map(template => (
            <div
              key={template.id}
              onClick={() => setFormData({ ...formData, template: template.id })}
              style={{
                padding: spacing.sm,
                border: formData.template === template.id ? `3px solid ${template.color}` : `2px solid ${colors.border}`,
                borderRadius,
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s',
                background: formData.template === template.id ? template.color + '10' : colors.surface
              }}
            >
              <div style={{ fontSize: '32px', marginBottom: '8px', display: 'flex', justifyContent: 'center' }}>
                <MonoIcon name={template.icon} size={24} />
              </div>
              <div style={{ fontWeight: '700', fontSize: '14px', color: colors.textMain }}>{template.name}</div>
              <div style={{ fontSize: '11px', color: colors.textSecondary, marginTop: '4px' }}>{template.description}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginTop: spacing.md }}>
        <button
          onClick={() => setStep(2)}
          style={{
            padding: '14px 24px',
            background: colors.surface,
            color: '#1a4d8f',
            border: '2px solid #1a4d8f',
            borderRadius,
            fontSize: '16px',
            fontWeight: '700',
            cursor: 'pointer'
          }}
        >
          ← Voltar
        </button>
        <button
          onClick={generateProposal}
          disabled={loading || !formData.downPayment}
          style={{
            flex: 1,
            padding: '14px 24px',
            background: loading || !formData.downPayment
              ? '#ccc'
              : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: colors.surface,
            border: 'none',
            borderRadius,
            fontSize: '16px',
            fontWeight: '700',
            cursor: loading || !formData.downPayment ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="clock" size={14} />
              Gerando proposta...
            </span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="star" size={14} />
              Gerar Proposta
            </span>
          )}
        </button>
      </div>
    </div>
  );

  const renderStep4 = () => {
    if (!generatedProposal) return null;

    const selectedTemplate = generatedProposal.template;
    const financing = generatedProposal.financing;

    return (
      <div style={{ display: 'grid', gap: '20px' }}>
        {/* Ações */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: spacing.sm,
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          borderRadius,
          color: colors.surface
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="check" size={16} />
              Proposta Gerada com Sucesso!
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '13px', opacity: 0.9 }}>
              Proposta #{generatedProposal.proposalNumber}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={downloadPDF}
              style={{
                padding: '10px 16px',
                background: colors.surface,
                color: '#10b981',
                border: 'none',
                borderRadius,
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="file" size={14} />
                Download PDF
              </span>
            </button>
            <button
              onClick={sendEmail}
              style={{
                padding: '10px 16px',
                background: 'rgba(255,255,255,0.2)',
                color: colors.surface,
                border: `2px solid ${colors.surface}`,
                borderRadius,
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="info" size={14} />
                Enviar por Email
              </span>
            </button>
            <button
              onClick={() => {
                setStep(1);
                setGeneratedProposal(null);
              }}
              style={{
                padding: '10px 16px',
                background: 'rgba(255,255,255,0.2)',
                color: colors.surface,
                border: `2px solid ${colors.surface}`,
                borderRadius,
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <MonoIcon name="star" size={14} />
                Nova Proposta
              </span>
            </button>
          </div>
        </div>

        {/* Preview da Proposta */}
        <div style={{
          background: colors.surface,
          padding: '40px',
          borderRadius,
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          border: `4px solid ${selectedTemplate.color}`
        }}>
          {/* Header da Proposta */}
          <div style={{
            textAlign: 'center',
            paddingBottom: '30px',
            borderBottom: `3px solid ${selectedTemplate.color}`,
            marginBottom: '30px'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px', display: 'flex', justifyContent: 'center' }}>
              <MonoIcon name={selectedTemplate.icon} size={32} />
            </div>
            <h1 style={{ margin: '0 0 10px 0', color: selectedTemplate.color, fontSize: '32px' }}>
              PROPOSTA COMERCIAL
            </h1>
            <p style={{ margin: 0, color: colors.textSecondary, fontSize: '16px' }}>
              Proposta #{generatedProposal.proposalNumber}
            </p>
            <p style={{ margin: '4px 0 0 0', color: colors.textTertiary, fontSize: '14px' }}>
              Gerada em {new Date(generatedProposal.generatedAt).toLocaleDateString('pt-BR')}
            </p>
          </div>

          {/* Dados do Cliente */}
          <div style={{ marginBottom: '30px' }}>
            <h2 style={{ color: selectedTemplate.color, fontSize: '20px', marginBottom: '15px', borderBottom: `2px solid ${selectedTemplate.color}20`, paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="user" size={16} />
              Dados do Cliente
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '15px' }}>
              <div><strong>Nome:</strong> {generatedProposal.clientName}</div>
              <div><strong>CPF:</strong> {generatedProposal.clientCPF || 'Não informado'}</div>
              <div><strong>Email:</strong> {generatedProposal.clientEmail}</div>
              <div><strong>Telefone:</strong> {generatedProposal.clientPhone}</div>
            </div>
          </div>

          {/* Dados do Imóvel */}
          <div style={{ marginBottom: '30px' }}>
            <h2 style={{ color: selectedTemplate.color, fontSize: '20px', marginBottom: '15px', borderBottom: `2px solid ${selectedTemplate.color}20`, paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="home" size={16} />
              Dados do Imóvel
            </h2>
            <div style={{ fontSize: '15px' }}>
              <div style={{ marginBottom: '10px' }}>
                <strong>Imóvel:</strong> {generatedProposal.propertyTitle}
              </div>
              <div style={{ marginBottom: '10px' }}>
                <strong>Endereço:</strong> {generatedProposal.propertyAddress}
              </div>
              {generatedProposal.propertyDescription && (
                <div style={{ marginTop: '12px', padding: '12px', background: '#f8f9fa', borderRadius }}>
                  {generatedProposal.propertyDescription}
                </div>
              )}
            </div>
          </div>

          {/* Condições Comerciais */}
          <div style={{ marginBottom: '30px' }}>
            <h2 style={{ color: selectedTemplate.color, fontSize: '20px', marginBottom: '15px', borderBottom: `2px solid ${selectedTemplate.color}20`, paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="money" size={16} />
              Condições Comerciais
            </h2>
            <div style={{
              background: `${selectedTemplate.color}10`,
              padding: spacing.md,
              borderRadius,
              border: `2px solid ${selectedTemplate.color}30`
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '15px' }}>
                <div style={{ padding: '12px', background: colors.surface, borderRadius }}>
                  <div style={{ color: colors.textSecondary, fontSize: '13px' }}>Valor do Imóvel</div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: selectedTemplate.color }}>
                    {formatCurrency(parseFloat(generatedProposal.propertyPrice))}
                  </div>
                </div>
                <div style={{ padding: '12px', background: colors.surface, borderRadius }}>
                  <div style={{ color: colors.textSecondary, fontSize: '13px' }}>Entrada</div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#10b981' }}>
                    {formatCurrency(parseFloat(generatedProposal.downPayment))}
                  </div>
                </div>
                {generatedProposal.subsidio > 0 && (
                  <div style={{ padding: '12px', background: colors.surface, borderRadius }}>
                    <div style={{ color: colors.textSecondary, fontSize: '13px' }}>Subsídio</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#8b5cf6' }}>
                      {formatCurrency(parseFloat(generatedProposal.subsidio))}
                    </div>
                  </div>
                )}
                <div style={{ padding: '12px', background: colors.surface, borderRadius }}>
                  <div style={{ color: colors.textSecondary, fontSize: '13px' }}>Valor Financiado</div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#f59e0b' }}>
                    {formatCurrency(financing.financedAmount)}
                  </div>
                </div>
                <div style={{ padding: '12px', background: colors.surface, borderRadius }}>
                  <div style={{ color: colors.textSecondary, fontSize: '13px' }}>Parcela Mensal</div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#ef4444' }}>
                    {formatCurrency(financing.monthlyPayment)}
                  </div>
                </div>
                <div style={{ padding: '12px', background: colors.surface, borderRadius }}>
                  <div style={{ color: colors.textSecondary, fontSize: '13px' }}>Prazo</div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#3b82f6' }}>
                    {generatedProposal.financingMonths} meses
                  </div>
                </div>
                <div style={{ padding: '12px', background: colors.surface, borderRadius }}>
                  <div style={{ color: colors.textSecondary, fontSize: '13px' }}>Taxa de Juros</div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#64748b' }}>
                    {generatedProposal.interestRate}% a.a.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Validade */}
          {generatedProposal.validUntil && (
            <div style={{
              padding: spacing.sm,
              background: '#fff3cd',
              border: '2px solid #ffc107',
              borderRadius,
              textAlign: 'center',
              marginTop: '30px'
            }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <MonoIcon name="clock" size={14} />
                Proposta válida até:
              </strong> {new Date(generatedProposal.validUntil).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
            </div>
          )}

          {/* Assinatura */}
          <div style={{ marginTop: '50px', paddingTop: '30px', borderTop: `2px solid ${colors.border}` }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ borderTop: `2px solid ${colors.textMain}`, paddingTop: '10px', marginTop: '60px' }}>
                  <strong>Corretor Responsável</strong>
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ borderTop: `2px solid ${colors.textMain}`, paddingTop: '10px', marginTop: '60px' }}>
                  <strong>{generatedProposal.clientName}</strong>
                  <div style={{ fontSize: '13px', color: colors.textSecondary }}>Cliente</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const steps = [
    { number: 1, label: 'Cliente', icon: 'user' },
    { number: 2, label: 'Imóvel', icon: 'home' },
    { number: 3, label: 'Condições', icon: 'money' },
    { number: 4, label: 'Proposta', icon: 'file' }
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8f9fa 0%, #e8eef3 100%)' }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        color: colors.surface,
        padding: '15px 20px',
        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: colors.surface,
                cursor: 'pointer',
                padding: '8px 16px',
                borderRadius,
                fontWeight: '600'
              }}
            >
              ← Voltar
            </button>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="clipboard" size={18} />
              Gerador de Propostas
            </h1>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: spacing.md }}>
        {/* Progress Steps */}
        <div style={{
          background: colors.surface,
          padding: spacing.md,
          borderRadius,
          marginBottom: spacing.md,
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {steps.map((s, index) => (
              <React.Fragment key={s.number}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  flex: 1
                }}>
                  <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: step >= s.number 
                      ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                      : colors.border,
                    color: step >= s.number ? colors.surface : colors.textTertiary,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                    fontWeight: '700',
                    boxShadow: step >= s.number ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'none'
                  }}>
                    <MonoIcon name={step > s.number ? 'check' : s.icon} size={18} />
                  </div>
                  <span style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    color: step >= s.number ? '#10b981' : colors.textTertiary
                  }}>
                    {s.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div style={{
                    flex: 1,
                    height: '3px',
                    background: step > s.number ? '#10b981' : colors.border,
                    marginTop: '-20px'
                  }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{
          background: colors.surface,
          padding: spacing.lg,
          borderRadius,
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
        }}>
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
        </div>
      </main>
    </div>
  );
};

export default ProposalGeneratorScreen;

