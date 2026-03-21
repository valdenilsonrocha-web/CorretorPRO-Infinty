import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiBaseUrl } from '../config/api.config';
import { translateError } from '../utils/errorTranslator';
import MonoIcon from '../components/MonoIcon';

const parseList = (value) => {
  if (!value) return [];
  return value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
};

const parseNumber = (value) => {
  const n = Number(value);
  return Number.isNaN(n) ? undefined : n;
};

const parseCommute = (value) => {
  if (!value) return [];
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [place, time] = line.split('-').map((p) => p.trim());
      return place ? { place, maxTimeMinutes: parseNumber(time) } : null;
    })
    .filter(Boolean);
};

const AddClientScreen = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [touched, setTouched] = useState({});
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    document: '',
    leadSource: '',
    status: 'Novo',
    // Perfil
    age: '',
    maritalStatus: '',
    occupation: '',
    company: '',
    incomeRange: '',
    workModel: 'hibrido',
    // Familia
    spouseName: '',
    dependents: '',
    childrenAges: '',
    pets: '',
    accessibilityNeeds: '',
    schoolingPriority: '',
    elderlyCare: false,
    // Financas
    minPrice: '',
    maxPrice: '',
    downPayment: '',
    intendsFinancing: true,
    bankPreference: '',
    approvalStage: 'nao_iniciado',
    investmentHorizonMonths: '',
    rentalYieldTarget: '',
    // Preferencias
    purpose: 'morar',
    propertyTypes: '',
    bedrooms: '',
    suites: '',
    parkingSpots: '',
    areaMin: '',
    areaMax: '',
    neighborhoods: '',
    mustHaveAmenities: '',
    niceToHaveAmenities: '',
    petFriendly: true,
    noiseTolerance: '',
    sunlightPreference: '',
    floorPreference: '',
    viewPreference: '',
    mobility: '',
    commute: '',
    // Lifestyle
    hobbies: '',
    sports: '',
    dining: '',
    culture: '',
    outdoor: '',
    // Comunicacao
    preferredChannels: 'whatsapp,email',
    bestTime: '',
    commNotes: '',
    // Alertas
    alertsEnabled: true,
    alertFrequency: 'imediato',
    alertMaxPerDay: 5,
    alertChannels: 'whatsapp,email',
    alertKeywords: '',
    // Outros
    tags: '',
    notes: ''
  });

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const isFieldInvalid = (fieldName) => {
    return touched[fieldName] && !form[fieldName];
  };

  const getInputStyle = (fieldName, isRequired = false) => {
    const baseStyle = {
      width: '100%',
      padding: '10px',
      borderRadius,
      border: `1px solid ${colors.border}`,
      marginTop: '6px',
      boxSizing: 'border-box'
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

  const buildPayload = () => {
    return {
      name: form.name,
      email: form.email,
      phone: form.phone,
      document: form.document,
      leadSource: form.leadSource,
      status: form.status,
      profile: {
        age: parseNumber(form.age),
        maritalStatus: form.maritalStatus,
        occupation: form.occupation,
        company: form.company,
        incomeRange: form.incomeRange,
        workModel: form.workModel
      },
      family: {
        spouseName: form.spouseName,
        dependents: parseNumber(form.dependents),
        childrenAges: parseList(form.childrenAges).map((n) => parseNumber(n)).filter((n) => typeof n === 'number'),
        pets: parseList(form.pets),
        accessibilityNeeds: form.accessibilityNeeds,
        schoolingPriority: form.schoolingPriority,
        elderlyCare: Boolean(form.elderlyCare)
      },
      financial: {
        minPrice: parseNumber(form.minPrice),
        maxPrice: parseNumber(form.maxPrice),
        downPayment: parseNumber(form.downPayment),
        financing: {
          intends: Boolean(form.intendsFinancing),
          bankPreference: form.bankPreference,
          approvalStage: form.approvalStage
        },
        investmentHorizonMonths: parseNumber(form.investmentHorizonMonths),
        rentalYieldTarget: parseNumber(form.rentalYieldTarget)
      },
      preferences: {
        purpose: form.purpose,
        propertyTypes: parseList(form.propertyTypes),
        bedrooms: parseNumber(form.bedrooms),
        suites: parseNumber(form.suites),
        parkingSpots: parseNumber(form.parkingSpots),
        areaMin: parseNumber(form.areaMin),
        areaMax: parseNumber(form.areaMax),
        neighborhoods: parseList(form.neighborhoods),
        mustHaveAmenities: parseList(form.mustHaveAmenities),
        niceToHaveAmenities: parseList(form.niceToHaveAmenities),
        petFriendly: Boolean(form.petFriendly),
        noiseTolerance: form.noiseTolerance,
        sunlightPreference: form.sunlightPreference,
        floorPreference: form.floorPreference,
        viewPreference: form.viewPreference,
        mobility: form.mobility,
        commute: parseCommute(form.commute)
      },
      lifestyle: {
        hobbies: parseList(form.hobbies),
        sports: parseList(form.sports),
        dining: parseList(form.dining),
        culture: parseList(form.culture),
        outdoor: parseList(form.outdoor)
      },
      communication: {
        preferredChannels: parseList(form.preferredChannels),
        bestTime: form.bestTime,
        notes: form.commNotes
      },
      alerts: {
        enabled: Boolean(form.alertsEnabled),
        frequency: form.alertFrequency,
        maxPerDay: parseNumber(form.alertMaxPerDay) ?? 5,
        channels: parseList(form.alertChannels),
        keywords: parseList(form.alertKeywords)
      },
      tags: parseList(form.tags),
      notes: form.notes
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar campos obrigatórios
    if (!form.name || !form.phone) {
      setError('Por favor, preencha todos os campos obrigatórios (Nome e Telefone)');
      setTouched({ name: true, phone: true });
      return;
    }
    
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const payload = buildPayload();
      const res = await fetch(`${getApiBaseUrl()}/api/clients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.message || 'Falha ao salvar cliente');
      }
      setSuccess('Cliente cadastrado com sucesso.');
      setTimeout(() => navigate('/clients'), 800);
    } catch (err) {
      setError(translateError(err) || 'Erro ao salvar cliente');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    borderRadius,
    border: `1px solid ${colors.border}`,
    marginTop: '6px',
    boxSizing: 'border-box'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '4px',
    fontWeight: '500',
    color: colors.textMain
  };

  return (
    <div style={{ minHeight: '100vh', background: colors.background }}>
      <header style={{ background: colors.primary, color: colors.surface, padding: '18px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={() => navigate('/clients')} style={{ background: 'none', border: 'none', color: colors.surface, fontSize: '18px', cursor: 'pointer' }}>← Voltar</button>
          <h1 style={{ margin: 0, flex: 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <MonoIcon name="clipboard" size={18} />
            Novo Cliente
          </h1>
          <div style={{ width: '60px' }} />
        </div>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: `${spacing.md} 20px` }}>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '18px' }}>
          {(error || success) && (
            <div style={{
              background: error ? '#fee' : '#e8f5e9',
              color: error ? colors.error : '#2e7d32',
              padding: '12px 14px',
              borderRadius,
              border: error ? '1px solid #f5c2c7' : '1px solid #c8e6c9'
            }}>
              {error || success}
            </div>
          )}

          <section style={{ background: colors.surface, padding: '18px', borderRadius, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 10px 0', color: colors.textMain }}>Identificação</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Nome <span style={{ color: '#d32f2f' }}>*</span></label>
                <input 
                  style={getInputStyle('name', true)} 
                  value={form.name} 
                  onChange={(e) => handleChange('name', e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                  placeholder="Digite o nome completo"
                />
                {isFieldInvalid('name') && <span style={{ color: '#d32f2f', fontSize: '12px' }}>Campo obrigatório</span>}
              </div>
              <div>
                <label style={labelStyle}>Telefone <span style={{ color: '#d32f2f' }}>*</span></label>
                <input 
                  style={getInputStyle('phone', true)} 
                  value={form.phone} 
                  onChange={(e) => handleChange('phone', e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                  placeholder="(00) 00000-0000"
                />
                {isFieldInvalid('phone') && <span style={{ color: '#d32f2f', fontSize: '12px' }}>Campo obrigatório</span>}
              </div>
              <div>
                <label style={labelStyle}>E-mail</label>
                <input 
                  style={inputStyle} 
                  value={form.email} 
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="email@exemplo.com"
                />
              </div>
              <div>
                <label style={labelStyle}>Documento (CPF)</label>
                <input 
                  style={inputStyle} 
                  value={form.document} 
                  onChange={(e) => handleChange('document', e.target.value)}
                  placeholder="000.000.000-00"
                />
              </div>
              <div>
                <label style={labelStyle}>Status</label>
                <select style={inputStyle} value={form.status} onChange={(e) => handleChange('status', e.target.value)}>
                  <option>Novo</option>
                  <option>Qualificação</option>
                  <option>Visita</option>
                  <option>Proposta</option>
                  <option>Ganho</option>
                  <option>Perdido</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Origem do lead</label>
                <input 
                  style={inputStyle} 
                  value={form.leadSource} 
                  onChange={(e) => handleChange('leadSource', e.target.value)}
                  placeholder="Ex: Facebook, Indicação..."
                />
              </div>
            </div>
          </section>

          <section style={{ background: colors.surface, padding: '18px', borderRadius, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 10px 0', color: colors.textMain }}>Perfil</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Idade</label>
                <input style={inputStyle} value={form.age} onChange={(e) => handleChange('age', e.target.value)} placeholder="Ex: 35" />
              </div>
              <div>
                <label style={labelStyle}>Estado civil</label>
                <input style={inputStyle} value={form.maritalStatus} onChange={(e) => handleChange('maritalStatus', e.target.value)} placeholder="Ex: Casado" />
              </div>
              <div>
                <label style={labelStyle}>Profissão</label>
                <input style={inputStyle} value={form.occupation} onChange={(e) => handleChange('occupation', e.target.value)} placeholder="Ex: Engenheiro" />
              </div>
              <div>
                <label style={labelStyle}>Empresa</label>
                <input style={inputStyle} value={form.company} onChange={(e) => handleChange('company', e.target.value)} placeholder="Nome da empresa" />
              </div>
              <div>
                <label style={labelStyle}>Faixa de renda</label>
                <input style={inputStyle} value={form.incomeRange} onChange={(e) => handleChange('incomeRange', e.target.value)} placeholder="Ex: R$ 10.000 - R$ 15.000" />
              </div>
              <div>
                <label style={labelStyle}>Modelo de trabalho</label>
                <select style={inputStyle} value={form.workModel} onChange={(e) => handleChange('workModel', e.target.value)}>
                  <option value="presencial">Presencial</option>
                  <option value="hibrido">Híbrido</option>
                  <option value="remoto">Remoto</option>
                </select>
              </div>
            </div>
          </section>

          <section style={{ background: colors.surface, padding: '18px', borderRadius, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 10px 0', color: colors.textMain }}>Família</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Cônjuge</label>
                <input style={inputStyle} value={form.spouseName} onChange={(e) => handleChange('spouseName', e.target.value)} placeholder="Nome do cônjuge" />
              </div>
              <div>
                <label style={labelStyle}>Número de dependentes</label>
                <input style={inputStyle} value={form.dependents} onChange={(e) => handleChange('dependents', e.target.value)} placeholder="Ex: 2" />
              </div>
              <div>
                <label style={labelStyle}>Idades dos filhos</label>
                <input style={inputStyle} value={form.childrenAges} onChange={(e) => handleChange('childrenAges', e.target.value)} placeholder="Ex: 3, 7, 12" />
              </div>
              <div>
                <label style={labelStyle}>Animais de estimação</label>
                <input style={inputStyle} value={form.pets} onChange={(e) => handleChange('pets', e.target.value)} placeholder="Ex: Cachorro, Gato" />
              </div>
              <div>
                <label style={labelStyle}>Necessidades de acessibilidade</label>
                <input style={inputStyle} value={form.accessibilityNeeds} onChange={(e) => handleChange('accessibilityNeeds', e.target.value)} placeholder="Ex: Rampa, Elevador" />
              </div>
              <div>
                <label style={labelStyle}>Prioridade escolar</label>
                <input style={inputStyle} value={form.schoolingPriority} onChange={(e) => handleChange('schoolingPriority', e.target.value)} placeholder="Ex: Escola próxima" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" checked={form.elderlyCare} onChange={(e) => handleChange('elderlyCare', e.target.checked)} />
                <label style={labelStyle}>Cuidados com idosos</label>
              </div>
            </div>
          </section>

          <section style={{ background: colors.surface, padding: '18px', borderRadius, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 10px 0', color: colors.textMain }}>Finanças</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Valor mínimo (R$)</label>
                <input style={inputStyle} value={form.minPrice} onChange={(e) => handleChange('minPrice', e.target.value)} placeholder="Ex: 500000" />
              </div>
              <div>
                <label style={labelStyle}>Valor máximo (R$)</label>
                <input style={inputStyle} value={form.maxPrice} onChange={(e) => handleChange('maxPrice', e.target.value)} placeholder="Ex: 800000" />
              </div>
              <div>
                <label style={labelStyle}>Valor de entrada (R$)</label>
                <input style={inputStyle} value={form.downPayment} onChange={(e) => handleChange('downPayment', e.target.value)} placeholder="Ex: 200000" />
              </div>
              <div>
                <label style={labelStyle}>Banco de preferência</label>
                <input style={inputStyle} value={form.bankPreference} onChange={(e) => handleChange('bankPreference', e.target.value)} placeholder="Ex: Caixa, Bradesco" />
              </div>
              <div>
                <label style={labelStyle}>Status do financiamento</label>
                <select style={inputStyle} value={form.approvalStage} onChange={(e) => handleChange('approvalStage', e.target.value)}>
                  <option value="nao_iniciado">Não iniciado</option>
                  <option value="em_andamento">Em andamento</option>
                  <option value="aprovado">Aprovado</option>
                  <option value="reprovado">Reprovado</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Horizonte de investimento (meses)</label>
                <input style={inputStyle} value={form.investmentHorizonMonths} onChange={(e) => handleChange('investmentHorizonMonths', e.target.value)} placeholder="Ex: 12" />
              </div>
              <div>
                <label style={labelStyle}>Meta de retorno (%)</label>
                <input style={inputStyle} value={form.rentalYieldTarget} onChange={(e) => handleChange('rentalYieldTarget', e.target.value)} placeholder="Ex: 5" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" checked={form.intendsFinancing} onChange={(e) => handleChange('intendsFinancing', e.target.checked)} />
                <label style={labelStyle}>Pretende financiar</label>
              </div>
            </div>
          </section>

          <section style={{ background: colors.surface, padding: '18px', borderRadius, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 10px 0', color: colors.textMain }}>Preferências de imóvel</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Propósito</label>
                <select style={inputStyle} value={form.purpose} onChange={(e) => handleChange('purpose', e.target.value)}>
                  <option value="morar">Morar</option>
                  <option value="investir">Investir</option>
                  <option value="alugar">Alugar</option>
                  <option value="misto">Misto</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Tipos de imóvel</label>
                <input style={inputStyle} value={form.propertyTypes} onChange={(e) => handleChange('propertyTypes', e.target.value)} placeholder="Ex: Apartamento, Casa, Studio" />
              </div>
              <div>
                <label style={labelStyle}>Número de dormitórios</label>
                <input style={inputStyle} value={form.bedrooms} onChange={(e) => handleChange('bedrooms', e.target.value)} placeholder="Ex: 3" />
              </div>
              <div>
                <label style={labelStyle}>Número de suítes</label>
                <input style={inputStyle} value={form.suites} onChange={(e) => handleChange('suites', e.target.value)} placeholder="Ex: 1" />
              </div>
              <div>
                <label style={labelStyle}>Vagas de garagem</label>
                <input style={inputStyle} value={form.parkingSpots} onChange={(e) => handleChange('parkingSpots', e.target.value)} placeholder="Ex: 2" />
              </div>
              <div>
                <label style={labelStyle}>Área mínima (m²)</label>
                <input style={inputStyle} value={form.areaMin} onChange={(e) => handleChange('areaMin', e.target.value)} placeholder="Ex: 80" />
              </div>
              <div>
                <label style={labelStyle}>Área máxima (m²)</label>
                <input style={inputStyle} value={form.areaMax} onChange={(e) => handleChange('areaMax', e.target.value)} placeholder="Ex: 120" />
              </div>
              <div>
                <label style={labelStyle}>Bairros de interesse</label>
                <input style={inputStyle} value={form.neighborhoods} onChange={(e) => handleChange('neighborhoods', e.target.value)} placeholder="Ex: Moema, Vila Olímpia, Pinheiros" />
              </div>
              <div>
                <label style={labelStyle}>Amenidades obrigatórias</label>
                <input style={inputStyle} value={form.mustHaveAmenities} onChange={(e) => handleChange('mustHaveAmenities', e.target.value)} placeholder="Ex: Piscina, Academia" />
              </div>
              <div>
                <label style={labelStyle}>Amenidades desejáveis</label>
                <input style={inputStyle} value={form.niceToHaveAmenities} onChange={(e) => handleChange('niceToHaveAmenities', e.target.value)} placeholder="Ex: Salão de festas, Churrasqueira" />
              </div>
              <div>
                <label style={labelStyle}>Preferência de iluminação</label>
                <input style={inputStyle} value={form.sunlightPreference} onChange={(e) => handleChange('sunlightPreference', e.target.value)} placeholder="Ex: Manhã, Tarde" />
              </div>
              <div>
                <label style={labelStyle}>Preferência de andar</label>
                <input style={inputStyle} value={form.floorPreference} onChange={(e) => handleChange('floorPreference', e.target.value)} placeholder="Ex: Alto, Térreo" />
              </div>
              <div>
                <label style={labelStyle}>Vista desejada</label>
                <input style={inputStyle} value={form.viewPreference} onChange={(e) => handleChange('viewPreference', e.target.value)} placeholder="Ex: Mar, Parque" />
              </div>
              <div>
                <label style={labelStyle}>Meios de transporte</label>
                <input style={inputStyle} value={form.mobility} onChange={(e) => handleChange('mobility', e.target.value)} placeholder="Ex: Metrô, Carro, Ônibus" />
              </div>
              <div>
                <label style={labelStyle}>Tolerância a ruído</label>
                <input style={inputStyle} value={form.noiseTolerance} onChange={(e) => handleChange('noiseTolerance', e.target.value)} placeholder="Ex: Baixa, Média, Alta" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" checked={form.petFriendly} onChange={(e) => handleChange('petFriendly', e.target.checked)} />
                <label style={labelStyle}>Aceita pets</label>
              </div>
              <div>
                <label style={labelStyle}>Deslocamento (uma por linha: local - minutos)</label>
                <textarea style={{ ...inputStyle, minHeight: '80px' }} value={form.commute} onChange={(e) => handleChange('commute', e.target.value)} placeholder="Ex:&#10;Trabalho - 30&#10;Escola - 15" />
              </div>
            </div>
          </section>

          <section style={{ background: colors.surface, padding: '18px', borderRadius, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 10px 0', color: colors.textMain }}>Estilo de vida</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div>
                <label>Hobbies</label>
                <input style={inputStyle} value={form.hobbies} onChange={(e) => handleChange('hobbies', e.target.value)} />
              </div>
              <div>
                <label>Esportes</label>
                <input style={inputStyle} value={form.sports} onChange={(e) => handleChange('sports', e.target.value)} />
              </div>
              <div>
                <label>Gastronomia</label>
                <input style={inputStyle} value={form.dining} onChange={(e) => handleChange('dining', e.target.value)} />
              </div>
              <div>
                <label>Cultura</label>
                <input style={inputStyle} value={form.culture} onChange={(e) => handleChange('culture', e.target.value)} />
              </div>
              <div>
                <label>Ao ar livre</label>
                <input style={inputStyle} value={form.outdoor} onChange={(e) => handleChange('outdoor', e.target.value)} />
              </div>
            </div>
          </section>

          <section style={{ background: colors.surface, padding: '18px', borderRadius, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 10px 0', color: colors.textMain }}>Comunicação e alertas</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Canais de comunicação preferidos</label>
                <input style={inputStyle} value={form.preferredChannels} onChange={(e) => handleChange('preferredChannels', e.target.value)} placeholder="Ex: WhatsApp, E-mail, Telefone" />
              </div>
              <div>
                <label style={labelStyle}>Melhor horário para contato</label>
                <input style={inputStyle} value={form.bestTime} onChange={(e) => handleChange('bestTime', e.target.value)} placeholder="Ex: Manhã, Tarde, Noite" />
              </div>
              <div>
                <label style={labelStyle}>Observações sobre comunicação</label>
                <input style={inputStyle} value={form.commNotes} onChange={(e) => handleChange('commNotes', e.target.value)} placeholder="Ex: Preferir ligação após 18h" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" checked={form.alertsEnabled} onChange={(e) => handleChange('alertsEnabled', e.target.checked)} />
                <label style={labelStyle}>Deseja receber alertas de novos imóveis</label>
              </div>
              <div>
                <label style={labelStyle}>Frequência de alertas</label>
                <select style={inputStyle} value={form.alertFrequency} onChange={(e) => handleChange('alertFrequency', e.target.value)}>
                  <option value="imediato">Imediato</option>
                  <option value="diario">Diário</option>
                  <option value="semanal">Semanal</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Máximo de alertas por dia</label>
                <input style={inputStyle} value={form.alertMaxPerDay} onChange={(e) => handleChange('alertMaxPerDay', e.target.value)} placeholder="Ex: 5" />
              </div>
              <div>
                <label style={labelStyle}>Canais para alertas</label>
                <input style={inputStyle} value={form.alertChannels} onChange={(e) => handleChange('alertChannels', e.target.value)} placeholder="Ex: WhatsApp, E-mail" />
              </div>
              <div>
                <label style={labelStyle}>Palavras-chave para alertas</label>
                <input style={inputStyle} value={form.alertKeywords} onChange={(e) => handleChange('alertKeywords', e.target.value)} placeholder="Ex: Piscina, Vista mar, Próximo metrô" />
              </div>
            </div>
          </section>

          <section style={{ background: colors.surface, padding: '18px', borderRadius, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 10px 0', color: colors.textMain }}>Etiquetas e observações</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Etiquetas</label>
                <input style={inputStyle} value={form.tags} onChange={(e) => handleChange('tags', e.target.value)} placeholder="Ex: VIP, Urgente, Investidor" />
              </div>
              <div>
                <label style={labelStyle}>Observações gerais</label>
                <textarea style={{ ...inputStyle, minHeight: '80px' }} value={form.notes} onChange={(e) => handleChange('notes', e.target.value)} placeholder="Adicione aqui qualquer observação importante sobre o cliente..." />
              </div>
            </div>
          </section>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '14px 18px',
                background: loading ? '#ccc' : `linear-gradient(135deg, ${colors.primary} 0%, #0099FF 100%)`,
                color: colors.surface,
                border: 'none',
                borderRadius,
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: '700',
                flex: 1
              }}
            >
              {loading ? 'Salvando...' : 'Salvar cliente'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/clients')}
              style={{
                padding: '14px 18px',
                background: colors.border,
                color: colors.textMain,
                border: 'none',
                borderRadius,
                cursor: 'pointer',
                fontWeight: '700'
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default AddClientScreen;

