import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { compareFinancing, calculatePaymentCapacity } from '../services/financingService';
import { performCreditAnalysis } from '../services/creditAnalysisService';
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';

const FinancingSimulatorScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [formData, setFormData] = useState({
    valorImovel: 500000,
    entrada: 100000,
    prazoMeses: 360,
    taxaAnual: 10.5,
    subsidioGovernamental: 0,
    rendaMensal: 10000,
    programaHabitacional: 'SFH'
  });

  const [buyerData, setBuyerData] = useState({
    cpf: '',
    nome: '',
    idade: 35,
    renda: 10000,
    tempoEmprego: 36,
    tipoVinculo: 'CLT'
  });

  const [resultado, setResultado] = useState(null);
  const [analiseCredito, setAnaliseCredito] = useState(null);
  const [mostrarTabela, setMostrarTabela] = useState(false);
  const [mostrarAnaliseComprador, setMostrarAnaliseComprador] = useState(false);
  const [sistemaTabela, setSistemaTabela] = useState('sac');
  const [paginaTabela, setPaginaTabela] = useState(0);
  const [analisandoComprador, setAnalisandoComprador] = useState(false);

  useEffect(() => {
    if (location.state?.valorImovel) {
      setFormData(prev => ({
        ...prev,
        valorImovel: location.state.valorImovel,
        entrada: Math.min(prev.entrada || 0, location.state.valorImovel)
      }));
    }
  }, [location.state]);

  const propertyContext = location.state?.propertyTitle || location.state?.propertyId
    ? {
        title: location.state.propertyTitle,
        id: location.state.propertyId,
        valor: location.state.valorImovel
      }
    : null;

  const recursosProprios = formData.entrada + formData.subsidioGovernamental;
  const percentualRecursos = formData.valorImovel > 0
    ? (recursosProprios / formData.valorImovel) * 100
    : 0;

  // Limites dos programas habitacionais
  const programasHabitacionais = {
    'MCMV_CVA': {
      nome: 'MCMV / Casa Verde e Amarela',
      limiteValor: 350000,
      entradaMinima: 0, // Pode ter subsídio integral
      entradaMinimaPercentual: 5,
      subsidioMaximo: 47500,
      taxaMedia: 5.5,
      prazoMaximo: 360,
      rendaMaxima: 8000,
      descricao: 'Destinado a famílias com renda de até R$ 8.000'
    },
    'APOIO_PRODUCAO': {
      nome: 'Apoio à Produção',
      limiteValor: 240000,
      entradaMinima: 0,
      entradaMinimaPercentual: 5,
      subsidioMaximo: 55000,
      taxaMedia: 4.75,
      prazoMaximo: 360,
      rendaMaxima: 4000,
      descricao: 'Para renda familiar até R$ 4.000'
    },
    'SFH': {
      nome: 'SFH - Sistema Financeiro da Habitação',
      limiteValor: 1500000,
      entradaMinima: 20,
      entradaMinimaPercentual: 20,
      subsidioMaximo: 0,
      taxaMedia: 10.5,
      prazoMaximo: 420,
      rendaMaxima: null,
      descricao: 'Sistema tradicional com taxas reguladas'
    },
    'SFI': {
      nome: 'SFI - Sistema de Financiamento Imobiliário',
      limiteValor: null,
      entradaMinima: 20,
      entradaMinimaPercentual: 20,
      subsidioMaximo: 0,
      taxaMedia: 12.5,
      prazoMaximo: 420,
      rendaMaxima: null,
      descricao: 'Para imóveis acima de R$ 1.5 milhão'
    }
  };

  const programaSelecionado = programasHabitacionais[formData.programaHabitacional];
  
  // Validações do programa
  const validacoesProgramas = () => {
    const erros = [];
    const avisos = [];
    
    if (!programaSelecionado) return { erros, avisos, valido: true };
    
    // Validar valor máximo
    if (programaSelecionado.limiteValor && formData.valorImovel > programaSelecionado.limiteValor) {
      erros.push(`Valor do imóvel excede o limite de R$ ${programaSelecionado.limiteValor.toLocaleString('pt-BR')} do programa ${programaSelecionado.nome}`);
    }
    
    // Validar entrada mínima
    const percentualEntrada = (formData.entrada / formData.valorImovel) * 100;
    if (percentualEntrada < programaSelecionado.entradaMinimaPercentual) {
      erros.push(`Entrada mínima de ${programaSelecionado.entradaMinimaPercentual}% não atingida (atual: ${percentualEntrada.toFixed(1)}%)`);
    }
    
    // Validar renda máxima
    if (programaSelecionado.rendaMaxima && formData.rendaMensal > programaSelecionado.rendaMaxima) {
      erros.push(`Renda mensal de R$ ${formData.rendaMensal.toLocaleString('pt-BR')} excede o limite de R$ ${programaSelecionado.rendaMaxima.toLocaleString('pt-BR')} do programa`);
    }
    
    // Validar subsídio máximo
    if (formData.subsidioGovernamental > programaSelecionado.subsidioMaximo) {
      avisos.push(`Subsídio de R$ ${formData.subsidioGovernamental.toLocaleString('pt-BR')} excede o máximo de R$ ${programaSelecionado.subsidioMaximo.toLocaleString('pt-BR')}`);
    }
    
    // Validar prazo máximo
    if (formData.prazoMeses > programaSelecionado.prazoMaximo) {
      avisos.push(`Prazo de ${formData.prazoMeses} meses excede o máximo de ${programaSelecionado.prazoMaximo} meses`);
    }
    
    return { erros, avisos, valido: erros.length === 0 };
  };
  
  const validacao = validacoesProgramas();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0
    }));
  };

  const handleBuyerInputChange = (e) => {
    const { name, value } = e.target;
    setBuyerData(prev => ({
      ...prev,
      [name]: name === 'cpf' || name === 'nome' || name === 'tipoVinculo' ? value : parseFloat(value) || 0
    }));
  };

  const handleSimular = () => {
    const comparacao = compareFinancing(
      formData.valorImovel,
      formData.entrada,
      formData.prazoMeses,
      formData.taxaAnual,
      formData.subsidioGovernamental
    );
    
    const capacidade = calculatePaymentCapacity(formData.rendaMensal);
    
    setResultado({ ...comparacao, capacidade });
  };

  const handleAnalisarComprador = () => {
    if (!buyerData.cpf || !buyerData.nome) {
      alert('Por favor, preencha CPF e Nome do comprador');
      return;
    }

    setAnalisandoComprador(true);
    
    // Simula tempo de processamento da IA
    setTimeout(() => {
      const analise = performCreditAnalysis(buyerData);
      setAnaliseCredito(analise);
      setAnalisandoComprador(false);
      setMostrarAnaliseComprador(true);
    }, 2000);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const renderTabela = () => {
    if (!resultado || !mostrarTabela) return null;

    const dados = sistemaTabela === 'sac' ? resultado.sac : resultado.price;
    const parcelasPorPagina = 12;
    const inicio = paginaTabela * parcelasPorPagina;
    const fim = inicio + parcelasPorPagina;
    const parcelasPagina = dados.parcelas.slice(inicio, fim);
    const totalPaginas = Math.ceil(dados.parcelas.length / parcelasPorPagina);

    return (
      <div style={{
        background: colors.surface,
        borderRadius,
        padding: spacing.md,
        marginTop: spacing.md,
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
          <h3 style={{ margin: 0, color: '#1a4d8f' }}>
            📋 Tabela de Amortização - {sistemaTabela.toUpperCase()}
          </h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setSistemaTabela('sac')}
              style={{
                padding: '8px 16px',
                background: sistemaTabela === 'sac' ? '#1a4d8f' : colors.border,
                color: sistemaTabela === 'sac' ? colors.surface : colors.textMain,
                border: 'none',
                borderRadius,
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              SAC
            </button>
            <button
              onClick={() => setSistemaTabela('price')}
              style={{
                padding: '8px 16px',
                background: sistemaTabela === 'price' ? '#1a4d8f' : colors.border,
                color: sistemaTabela === 'price' ? colors.surface : colors.textMain,
                border: 'none',
                borderRadius,
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              PRICE
            </button>
            <button
              onClick={() => setMostrarTabela(false)}
              style={{
                padding: '8px 16px',
                background: '#ef4444',
                color: colors.surface,
                border: 'none',
                borderRadius,
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              ✕ Fechar
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '13px'
          }}>
            <thead>
              <tr style={{ background: '#f0f5ff', borderBottom: '2px solid #1a4d8f' }}>
                <th style={{ padding: '12px', textAlign: 'center' }}>Parcela</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Prestação</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Amortização</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Juros</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Saldo Devedor</th>
              </tr>
            </thead>
            <tbody>
              {parcelasPagina.map((parcela, idx) => (
                <tr key={idx} style={{
                  borderBottom: `1px solid ${colors.border}`,
                  background: idx % 2 === 0 ? colors.surface : '#f9f9f9'
                }}>
                  <td style={{ padding: '10px', textAlign: 'center', fontWeight: '600' }}>
                    {parcela.numero}
                  </td>
                  <td style={{ padding: '10px', textAlign: 'right', color: '#1a4d8f', fontWeight: '600' }}>
                    {formatCurrency(parcela.prestacao)}
                  </td>
                  <td style={{ padding: '10px', textAlign: 'right', color: colors.success }}>
                    {formatCurrency(parcela.amortizacao)}
                  </td>
                  <td style={{ padding: '10px', textAlign: 'right', color: '#ef4444' }}>
                    {formatCurrency(parcela.juros)}
                  </td>
                  <td style={{ padding: '10px', textAlign: 'right' }}>
                    {formatCurrency(parcela.saldoDevedor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: spacing.md,
          paddingTop: '20px',
          borderTop: `2px solid ${colors.border}`
        }}>
          <button
            onClick={() => setPaginaTabela(Math.max(0, paginaTabela - 1))}
            disabled={paginaTabela === 0}
            style={{
              padding: '8px 16px',
              background: paginaTabela === 0 ? colors.border : '#1a4d8f',
              color: paginaTabela === 0 ? colors.textTertiary : colors.surface,
              border: 'none',
              borderRadius,
              cursor: paginaTabela === 0 ? 'not-allowed' : 'pointer',
              fontWeight: '600'
            }}
          >
            ← Anterior
          </button>

          <span style={{ color: colors.textSecondary, fontSize: '14px' }}>
            Página {paginaTabela + 1} de {totalPaginas} • 
            Mostrando parcelas {inicio + 1} a {Math.min(fim, dados.parcelas.length)} de {dados.parcelas.length}
          </span>

          <button
            onClick={() => setPaginaTabela(Math.min(totalPaginas - 1, paginaTabela + 1))}
            disabled={paginaTabela === totalPaginas - 1}
            style={{
              padding: '8px 16px',
              background: paginaTabela === totalPaginas - 1 ? colors.border : '#1a4d8f',
              color: paginaTabela === totalPaginas - 1 ? colors.textTertiary : colors.surface,
              border: 'none',
              borderRadius,
              cursor: paginaTabela === totalPaginas - 1 ? 'not-allowed' : 'pointer',
              fontWeight: '600'
            }}
          >
            Próxima →
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8f9fa 0%, #e8eef3 100%)',
      padding: spacing.md
    }}>
      {/* Header */}
      <header style={{
        background: `linear-gradient(135deg, ${colors.primary} 0%, #1a4d8f 50%, ${colors.primary} 100%)`,
        color: colors.surface,
        padding: '15px 20px',
        borderRadius,
        marginBottom: spacing.md,
        boxShadow: '0 4px 12px rgba(26, 77, 143, 0.3)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button
              onClick={() => navigate('/properties')}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: colors.surface,
                cursor: 'pointer',
                padding: '8px 16px',
                borderRadius,
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              ← Voltar
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img 
                src="/financiamento.png" 
                alt="Financiamento"
                style={{ width: '32px', height: '32px', objectFit: 'contain' }}
              />
              <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>
                Simulador de Financiamento
              </h1>
            </div>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {propertyContext && (
          <div style={{
            marginBottom: spacing.md,
            padding: spacing.sm,
            borderRadius,
            background: 'linear-gradient(135deg, #f0f5ff 0%, #e8eef3 100%)',
            border: '2px solid #1a4d8f',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px'
          }}>
            <div>
              <p style={{ margin: 0, color: '#1a4d8f', fontWeight: '700' }}>Simulando financiamento para:</p>
              <p style={{ margin: '4px 0 0 0', color: colors.primary, fontSize: '15px', fontWeight: '700' }}>
                {propertyContext.title || 'Imóvel vinculado'}
              </p>
              <p style={{ margin: 0, color: colors.textMain, fontSize: '12px' }}>
                Valor do imóvel: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(propertyContext.valor || formData.valorImovel)}
              </p>
            </div>
            {propertyContext.id && (
              <button
                onClick={() => navigate(`/property/${propertyContext.id}`)}
                style={{
                  padding: '10px 14px',
                  border: '1px solid #1a4d8f',
                  background: colors.surface,
                  color: '#1a4d8f',
                  borderRadius,
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                ↩️ Voltar para o imóvel
              </button>
            )}
          </div>
        )}
        {/* Análise do Comprador com IA */}
        <div style={{
          background: colors.surface,
          borderRadius,
          padding: '25px',
          marginBottom: spacing.md,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
            <h2 style={{ margin: 0, color: '#1a4d8f', fontSize: '20px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src="/IA.png" alt="IA" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
              Análise de Crédito com IA
            </h2>
            <button
              onClick={() => setMostrarAnaliseComprador(!mostrarAnaliseComprador)}
              style={{
                padding: '8px 16px',
                background: mostrarAnaliseComprador ? '#ef4444' : colors.success,
                color: colors.surface,
                border: 'none',
                borderRadius,
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              {mostrarAnaliseComprador ? '✕ Fechar' : '📊 Abrir Análise'}
            </button>
          </div>

          {mostrarAnaliseComprador && (
            <div>
              {/* Formulário do Comprador */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '15px',
                marginBottom: spacing.md,
                padding: spacing.md,
                background: '#f8f9fa',
                borderRadius
              }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: colors.textMain, fontWeight: '600', fontSize: '14px' }}>
                    📄 CPF
                  </label>
                  <input
                    type="text"
                    name="cpf"
                    placeholder="000.000.000-00"
                    value={buyerData.cpf}
                    onChange={handleBuyerInputChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: `2px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: colors.textMain, fontWeight: '600', fontSize: '14px' }}>
                    👤 Nome Completo
                  </label>
                  <input
                    type="text"
                    name="nome"
                    placeholder="Nome do comprador"
                    value={buyerData.nome}
                    onChange={handleBuyerInputChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: `2px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: colors.textMain, fontWeight: '600', fontSize: '14px' }}>
                    🎂 Idade
                  </label>
                  <input
                    type="number"
                    name="idade"
                    value={buyerData.idade}
                    onChange={handleBuyerInputChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: `2px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: colors.textMain, fontWeight: '600', fontSize: '14px' }}>
                    💼 Tipo de Vínculo
                  </label>
                  <select
                    name="tipoVinculo"
                    value={buyerData.tipoVinculo}
                    onChange={handleBuyerInputChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: `2px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  >
                    <option value="CLT">CLT</option>
                    <option value="Servidor Público">Servidor Público</option>
                    <option value="Empresário">Empresário</option>
                    <option value="Autônomo">Autônomo</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: colors.textMain, fontWeight: '600', fontSize: '14px' }}>
                    ⏱️ Tempo no Emprego (meses)
                  </label>
                  <input
                    type="number"
                    name="tempoEmprego"
                    value={buyerData.tempoEmprego}
                    onChange={handleBuyerInputChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: `2px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: colors.textMain, fontWeight: '600', fontSize: '14px' }}>
                    💵 Renda Mensal
                  </label>
                  <input
                    type="number"
                    name="renda"
                    value={buyerData.renda}
                    onChange={handleBuyerInputChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: `2px solid ${colors.border}`,
                      borderRadius,
                      fontSize: '14px'
                    }}
                  />
                </div>
              </div>

              <button
                onClick={handleAnalisarComprador}
                disabled={analisandoComprador}
                style={{
                  width: '100%',
                  padding: '15px',
                  background: analisandoComprador 
                    ? '#95a5a6' 
                    : 'linear-gradient(135deg, #8e44ad 0%, #9b59b6 100%)',
                  color: colors.surface,
                  border: 'none',
                  borderRadius,
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: analisandoComprador ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 12px rgba(142, 68, 173, 0.3)',
                  marginBottom: spacing.md
                }}
              >
                {analisandoComprador ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                    <span>🔄</span>
                    <span>Analisando com IA...</span>
                  </span>
                ) : (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                    <img src="/IA.png" alt="IA" style={{ width: '20px', height: '20px', objectFit: 'contain', filter: 'brightness(0) invert(1)' }} />
                    <span>Analisar Perfil de Crédito</span>
                  </span>
                )}
              </button>

              {/* Resultados da Análise */}
              {analiseCredito && (
                <div>
                  {/* Score e Probabilidade */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: spacing.md }}>
                    <div style={{
                      padding: spacing.md,
                      background: `linear-gradient(135deg, ${
                        analiseCredito.score >= 800 ? colors.success :
                        analiseCredito.score >= 700 ? '#2ecc71' :
                        analiseCredito.score >= 600 ? colors.warning :
                        analiseCredito.score >= 500 ? colors.warning : colors.error
                      } 0%, ${
                        analiseCredito.score >= 800 ? '#2ecc71' :
                        analiseCredito.score >= 700 ? '#3ddb85' :
                        analiseCredito.score >= 600 ? '#f1c40f' :
                        analiseCredito.score >= 500 ? colors.warning : colors.error
                      } 100%)`,
                      color: colors.surface,
                      borderRadius,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                    }}>
                      <p style={{ margin: '0 0 10px 0', fontSize: '14px', opacity: 0.9 }}>Score de Crédito</p>
                      <p style={{ margin: '0 0 5px 0', fontSize: '48px', fontWeight: '700' }}>{analiseCredito.score}</p>
                      <p style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>{analiseCredito.classificacao}</p>
                    </div>

                    <div style={{
                      padding: spacing.md,
                      background: `linear-gradient(135deg, ${
                        analiseCredito.probabilidadeAprovacao >= 70 ? colors.success :
                        analiseCredito.probabilidadeAprovacao >= 50 ? colors.warning : colors.error
                      } 0%, ${
                        analiseCredito.probabilidadeAprovacao >= 70 ? '#2ecc71' :
                        analiseCredito.probabilidadeAprovacao >= 50 ? '#f1c40f' : colors.error
                      } 100%)`,
                      color: colors.surface,
                      borderRadius,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                    }}>
                      <p style={{ margin: '0 0 10px 0', fontSize: '14px', opacity: 0.9 }}>Probabilidade de Aprovação</p>
                      <p style={{ margin: '0 0 5px 0', fontSize: '48px', fontWeight: '700' }}>{analiseCredito.probabilidadeAprovacao}%</p>
                      <p style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
                        Risco: {analiseCredito.riscoGeral.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  {/* Restrições e Dívidas */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: spacing.md }}>
                    <div style={{
                      padding: spacing.md,
                      background: analiseCredito.restricoes.status === 'limpo' ? '#f0fff4' : '#fff5f5',
                      border: `2px solid ${analiseCredito.restricoes.status === 'limpo' ? colors.success : '#ef4444'}`,
                      borderRadius
                    }}>
                      <h3 style={{ margin: '0 0 15px 0', color: '#1a4d8f', fontSize: '16px', fontWeight: '700' }}>
                        🔍 Restrições no CPF
                      </h3>
                      {analiseCredito.restricoes.status === 'limpo' ? (
                        <p style={{ margin: 0, color: colors.success, fontWeight: '600' }}>
                          ✅ CPF sem restrições!
                        </p>
                      ) : (
                        <div style={{ fontSize: '13px', color: colors.textMain }}>
                          {analiseCredito.restricoes.serasa && (
                            <p style={{ margin: '5px 0', color: '#ef4444' }}>
                              🚨 Serasa: {formatCurrency(analiseCredito.restricoes.detalhes.serasa?.valor || 0)}
                              <br /><span style={{ fontSize: '11px' }}>Desde: {analiseCredito.restricoes.detalhes.serasa?.desde}</span>
                            </p>
                          )}
                          {analiseCredito.restricoes.spc && (
                            <p style={{ margin: '5px 0', color: '#ef4444' }}>
                              🚨 SPC: {formatCurrency(analiseCredito.restricoes.detalhes.spc?.valor || 0)}
                              <br /><span style={{ fontSize: '11px' }}>Desde: {analiseCredito.restricoes.detalhes.spc?.desde}</span>
                            </p>
                          )}
                          {analiseCredito.restricoes.protestos && (
                            <p style={{ margin: '5px 0', color: '#ef4444' }}>⚠️ Protestos em cartório</p>
                          )}
                          {analiseCredito.restricoes.chequesSemFundo && (
                            <p style={{ margin: '5px 0', color: '#ef4444' }}>⚠️ Cheques sem fundo</p>
                          )}
                        </div>
                      )}
                    </div>

                    <div style={{
                      padding: spacing.md,
                      background: analiseCredito.dividas.status === 'limpo' ? '#f0fff4' : 
                                 analiseCredito.dividas.status === 'crítico' ? '#fff5f5' : '#fff9f0',
                      border: `2px solid ${
                        analiseCredito.dividas.status === 'limpo' ? colors.success :
                        analiseCredito.dividas.status === 'crítico' ? '#ef4444' : colors.warning
                      }`,
                      borderRadius
                    }}>
                      <h3 style={{ margin: '0 0 15px 0', color: '#1a4d8f', fontSize: '16px', fontWeight: '700' }}>
                        💳 Dívidas e Compromissos
                      </h3>
                      <div style={{ fontSize: '13px', color: colors.textMain }}>
                        <p style={{ margin: '5px 0' }}>
                          <strong>Total:</strong> {formatCurrency(analiseCredito.dividas.total)}
                        </p>
                        <p style={{ margin: '5px 0' }}>
                          <strong>Quantidade:</strong> {analiseCredito.dividas.quantidade} dívida(s)
                        </p>
                        <p style={{ margin: '5px 0' }}>
                          <strong>Comprometimento:</strong> {analiseCredito.dividas.comprometimentoRenda.toFixed(1)}% da renda
                        </p>
                        {analiseCredito.dividas.detalhes.length > 0 && (
                          <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: `1px solid ${colors.border}` }}>
                            {analiseCredito.dividas.detalhes.map((div, idx) => (
                              <p key={idx} style={{ margin: '3px 0', fontSize: '12px' }}>
                                • {div.tipo} ({div.banco}): {formatCurrency(div.valor)}
                                {div.atraso > 0 && <span style={{ color: '#ef4444' }}> - {div.atraso} dias atraso</span>}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Processos Judiciais */}
                  {analiseCredito.processos.quantidade > 0 && (
                    <div style={{
                      padding: spacing.md,
                      background: '#fff9f0',
                      border: `2px solid ${colors.warning}`,
                      borderRadius,
                      marginBottom: spacing.md
                    }}>
                      <h3 style={{ margin: '0 0 15px 0', color: '#1a4d8f', fontSize: '16px', fontWeight: '700' }}>
                        ⚖️ Processos Judiciais ({analiseCredito.processos.quantidade})
                      </h3>
                      {analiseCredito.processos.processos.map((proc, idx) => (
                        <div key={idx} style={{
                          padding: '10px',
                          background: colors.surface,
                          borderRadius,
                          marginBottom: '10px',
                          fontSize: '13px'
                        }}>
                          <p style={{ margin: '3px 0', fontWeight: '600' }}>
                            {proc.tipo} - {proc.tribunal}
                          </p>
                          <p style={{ margin: '3px 0' }}>
                            Processo: {proc.numero} | Valor: {formatCurrency(proc.valor)}
                          </p>
                          <p style={{ margin: '3px 0', color: proc.risco === 'alto' ? '#ef4444' : proc.risco === 'médio' ? colors.warning : colors.success }}>
                            Status: {proc.status} | Risco: {proc.risco.toUpperCase()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Estabilidade Financeira */}
                  <div style={{
                    padding: spacing.md,
                    background: '#f0f5ff',
                    border: '2px solid #1a4d8f',
                    borderRadius,
                    marginBottom: spacing.md
                  }}>
                    <h3 style={{ margin: '0 0 15px 0', color: '#1a4d8f', fontSize: '16px', fontWeight: '700' }}>
                      📊 Estabilidade Financeira: {analiseCredito.estabilidade.nivel.toUpperCase()}
                    </h3>
                    {analiseCredito.estabilidade.observacoes.map((obs, idx) => (
                      <p key={idx} style={{ margin: '8px 0', fontSize: '14px', color: colors.textMain }}>{obs}</p>
                    ))}
                  </div>

                  {/* Recomendações da IA */}
                  <div style={{
                    padding: spacing.md,
                    background: 'linear-gradient(135deg, #8e44ad 0%, #9b59b6 100%)',
                    color: colors.surface,
                    borderRadius,
                    marginBottom: spacing.md
                  }}>
                    <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <img src="/IA.png" alt="IA" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                      Recomendações da IA
                    </h3>
                    {analiseCredito.recomendacoes.map((rec, idx) => (
                      <p key={idx} style={{ margin: '8px 0', fontSize: '14px', lineHeight: '1.6' }}>{rec}</p>
                    ))}
                  </div>

                  {/* Bancos Recomendados */}
                  <div style={{
                    padding: spacing.md,
                    background: colors.surface,
                    border: `2px solid ${colors.success}`,
                    borderRadius
                  }}>
                    <h3 style={{ margin: '0 0 15px 0', color: colors.success, fontSize: '16px', fontWeight: '700' }}>
                      🏦 Bancos Recomendados para Seu Perfil
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
                      {analiseCredito.bancosRecomendados.map((banco, idx) => (
                        <div key={idx} style={{
                          padding: '15px',
                          background: '#f8f9fa',
                          borderRadius,
                          border: `1px solid ${colors.border}`
                        }}>
                          <p style={{ margin: '0 0 5px 0', fontSize: '16px', fontWeight: '700', color: '#1a4d8f' }}>
                            {banco.nome}
                          </p>
                          <p style={{ margin: '5px 0', fontSize: '20px', fontWeight: '700', color: colors.success }}>
                            {banco.taxa}% a.a.
                          </p>
                          <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: colors.textSecondary }}>
                            {banco.motivo}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Formulário */}
          <div style={{
            background: colors.surface,
            borderRadius,
            padding: '25px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ margin: '0 0 20px 0', color: '#1a4d8f', fontSize: '20px', fontWeight: '700' }}>
              📝 Dados da Simulação
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: colors.textMain,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  🏛️ Programa Habitacional
                </label>
                <select
                  name="programaHabitacional"
                  value={formData.programaHabitacional}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '2px solid #1a4d8f',
                    borderRadius,
                    fontSize: '15px',
                    fontWeight: '600',
                    background: colors.surface,
                    cursor: 'pointer'
                  }}
                >
                  <option value="MCMV_CVA">MCMV / Casa Verde e Amarela (até R$ 350k)</option>
                  <option value="APOIO_PRODUCAO">Apoio à Produção (até R$ 240k)</option>
                  <option value="SFH">SFH - Sistema Financeiro da Habitação (até R$ 1.5M)</option>
                  <option value="SFI">SFI - Sistema de Financiamento Imobiliário (acima R$ 1.5M)</option>
                </select>
                <span style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '4px', display: 'block' }}>
                  {programaSelecionado?.descricao}
                </span>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: colors.textMain,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  💵 Valor do Imóvel
                </label>
                <input
                  type="number"
                  name="valorImovel"
                  value={formData.valorImovel}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: validacao.valido ? `2px solid ${colors.border}` : '2px solid #ef4444',
                    borderRadius,
                    fontSize: '16px',
                    fontWeight: '600',
                    background: validacao.valido ? colors.surface : '#fff5f5'
                  }}
                />
                <span style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '4px', display: 'block' }}>
                  {formatCurrency(formData.valorImovel)}
                  {programaSelecionado?.limiteValor && (
                    <span style={{ color: formData.valorImovel > programaSelecionado.limiteValor ? '#ef4444' : colors.success, fontWeight: '600' }}>
                      {' '}(Limite: {formatCurrency(programaSelecionado.limiteValor)})
                    </span>
                  )}
                </span>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: colors.textMain,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  💰 Entrada ({((formData.entrada / formData.valorImovel) * 100).toFixed(1)}%)
                </label>
                <input
                  type="number"
                  name="entrada"
                  value={formData.entrada}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: validacao.valido ? `2px solid ${colors.border}` : '2px solid #ef4444',
                    borderRadius,
                    fontSize: '16px',
                    fontWeight: '600',
                    background: validacao.valido ? colors.surface : '#fff5f5'
                  }}
                />
                <span style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '4px', display: 'block' }}>
                  {formatCurrency(formData.entrada)}
                  {programaSelecionado && (
                    <span style={{ color: ((formData.entrada / formData.valorImovel) * 100) >= programaSelecionado.entradaMinimaPercentual ? colors.success : '#ef4444', fontWeight: '600' }}>
                      {' '}(Mínimo: {programaSelecionado.entradaMinimaPercentual}% = {formatCurrency(formData.valorImovel * programaSelecionado.entradaMinimaPercentual / 100)})
                    </span>
                  )}
                </span>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: colors.textMain,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  🏛️ Subsídio Governamental
                </label>
                <input
                  type="number"
                  name="subsidioGovernamental"
                  value={formData.subsidioGovernamental}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: `2px solid ${colors.border}`,
                    borderRadius,
                    fontSize: '16px',
                    fontWeight: '600'
                  }}
                />
                <span style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '4px', display: 'block' }}>
                  {formatCurrency(formData.subsidioGovernamental)} aplicados ao saldo financiado
                  {programaSelecionado?.subsidioMaximo > 0 && (
                    <span style={{ color: formData.subsidioGovernamental > programaSelecionado.subsidioMaximo ? colors.warning : colors.success, fontWeight: '600' }}>
                      {' '}(Máximo: {formatCurrency(programaSelecionado.subsidioMaximo)})
                    </span>
                  )}
                </span>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: colors.textMain,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  📅 Prazo ({(formData.prazoMeses / 12).toFixed(0)} anos)
                </label>
                <input
                  type="range"
                  name="prazoMeses"
                  min="12"
                  max="420"
                  step="12"
                  value={formData.prazoMeses}
                  onChange={handleInputChange}
                  style={{ width: '100%' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: colors.textSecondary }}>
                  <span>1 ano</span>
                  <span>{formData.prazoMeses} meses</span>
                  <span>35 anos</span>
                </div>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: colors.textMain,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  📊 Taxa de Juros Anual
                </label>
                <input
                  type="number"
                  name="taxaAnual"
                  value={formData.taxaAnual}
                  onChange={handleInputChange}
                  step="0.1"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: `2px solid ${colors.border}`,
                    borderRadius,
                    fontSize: '16px',
                    fontWeight: '600'
                  }}
                />
                <span style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '4px', display: 'block' }}>
                  {formData.taxaAnual}% ao ano ({(formData.taxaAnual / 12).toFixed(2)}% ao mês)
                  {programaSelecionado?.taxaMedia && (
                    <span style={{ color: '#1a4d8f', fontWeight: '600' }}>
                      {' '}(Taxa média {programaSelecionado.nome}: {programaSelecionado.taxaMedia}%)
                    </span>
                  )}
                </span>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: colors.textMain,
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  💼 Renda Mensal (Opcional)
                </label>
                <input
                  type="number"
                  name="rendaMensal"
                  value={formData.rendaMensal}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: `2px solid ${colors.border}`,
                    borderRadius,
                    fontSize: '16px',
                    fontWeight: '600'
                  }}
                />
                <span style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '4px', display: 'block' }}>
                  {formatCurrency(formData.rendaMensal)}
                </span>
              </div>

              {/* Alertas de Validação */}
              {(validacao.erros.length > 0 || validacao.avisos.length > 0) && (
                <div style={{ gridColumn: 'span 2', marginTop: '10px' }}>
                  {validacao.erros.map((erro, idx) => (
                    <div key={`erro-${idx}`} style={{
                      padding: '12px',
                      background: '#fff5f5',
                      border: '2px solid #ef4444',
                      borderRadius,
                      marginBottom: '8px',
                      fontSize: '13px',
                      color: '#c53030',
                      fontWeight: '600'
                    }}>
                      ❌ {erro}
                    </div>
                  ))}
                  {validacao.avisos.map((aviso, idx) => (
                    <div key={`aviso-${idx}`} style={{
                      padding: '12px',
                      background: '#fff9f0',
                      border: `2px solid ${colors.warning}`,
                      borderRadius,
                      marginBottom: '8px',
                      fontSize: '13px',
                      color: colors.warning,
                      fontWeight: '600'
                    }}>
                      ⚠️ {aviso}
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={handleSimular}
                disabled={!validacao.valido}
                style={{
                  marginTop: '10px',
                  padding: '15px',
                  background: validacao.valido 
                    ? `linear-gradient(135deg, ${colors.success} 0%, #2ecc71 100%)`
                    : '#95a5a6',
                  color: colors.surface,
                  border: 'none',
                  borderRadius,
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: validacao.valido ? 'pointer' : 'not-allowed',
                  boxShadow: validacao.valido ? '0 4px 12px rgba(39, 174, 96, 0.3)' : 'none',
                  opacity: validacao.valido ? 1 : 0.6
                }}
              >
                {validacao.valido ? '🔍 Simular Financiamento' : '⚠️ Corrija os erros para simular'}
              </button>
            </div>
          </div>

          {/* Resultados */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Tipo de Financiamento e Programa */}
            {resultado && (
              <div>
                <div style={{
                  background: `linear-gradient(135deg, #1a4d8f 0%, ${colors.primary} 100%)`,
                  color: colors.surface,
                  padding: '18px',
                  borderRadius,
                  boxShadow: '0 4px 12px rgba(26, 77, 143, 0.3)',
                  marginBottom: '15px'
                }}>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '17px', fontWeight: '700' }}>
                    🏛️ {programaSelecionado.nome}
                  </h3>
                  <p style={{ margin: 0, fontSize: '13px', opacity: 0.95 }}>
                    {programaSelecionado.descricao}
                  </p>
                </div>
                <div style={{
                  background: resultado.sfh.valido 
                    ? `linear-gradient(135deg, ${colors.success} 0%, #2ecc71 100%)`
                    : `linear-gradient(135deg, ${colors.warning} 0%, #f1c40f 100%)`,
                  color: colors.surface,
                  padding: '18px',
                  borderRadius,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '17px', fontWeight: '700' }}>
                    {resultado.sfh.valido ? '✅ SFH - Sistema Financeiro da Habitação' : '⚠️ SFI - Sistema de Financiamento Imobiliário'}
                  </h3>
                  <p style={{ margin: 0, fontSize: '13px' }}>
                    {resultado.sfh.valido 
                      ? 'Seu financiamento se enquadra no SFH com taxas reduzidas'
                      : resultado.sfh.erros.join(' • ')}
                  </p>
                </div>
              </div>
            )}

            {/* Subsídio Governamental */}
            {resultado && (
              <div style={{
                background: colors.surface,
                borderRadius,
                padding: spacing.md,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}>
                <h3 style={{ margin: '0 0 15px 0', color: '#1a4d8f', fontSize: '18px', fontWeight: '700' }}>
                  🏛️ Subsídio Governamental Considerado
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
                  <div style={{ padding: '15px', background: '#f0f5ff', borderRadius }}>
                    <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: colors.textSecondary }}>Subsídio Aplicado</p>
                    <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#1a4d8f' }}>
                      {formatCurrency(formData.subsidioGovernamental)}
                    </p>
                  </div>
                  <div style={{ padding: '15px', background: '#f0fff4', borderRadius }}>
                    <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: colors.textSecondary }}>Valor Financiado após Subsídio</p>
                    <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: colors.success }}>
                      {formatCurrency(resultado.sac.valorFinanciado)}
                    </p>
                  </div>
                  <div style={{ padding: '15px', background: '#fff9f0', borderRadius }}>
                    <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: colors.textSecondary }}>Recursos Próprios (Entrada + Subsídio)</p>
                    <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: colors.warning }}>
                      {percentualRecursos.toFixed(1)}% do valor do imóvel
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Capacidade de Pagamento */}
            {resultado && (
              <div style={{
                background: colors.surface,
                borderRadius,
                padding: spacing.md,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}>
                <h3 style={{ margin: '0 0 15px 0', color: '#1a4d8f', fontSize: '18px', fontWeight: '700' }}>
                  💼 Análise de Capacidade
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div style={{ padding: '15px', background: '#f0f5ff', borderRadius }}>
                    <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: colors.textSecondary }}>Parcela Máxima (30%)</p>
                    <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#1a4d8f' }}>
                      {formatCurrency(resultado.capacidade.parcelaMaxima)}
                    </p>
                  </div>
                  <div style={{ padding: '15px', background: '#f0fff4', borderRadius }}>
                    <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: colors.textSecondary }}>Recomendado (24%)</p>
                    <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: colors.success }}>
                      {formatCurrency(resultado.capacidade.recomendacao)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Comparação SAC vs PRICE */}
            {resultado && (
              <div style={{
                background: colors.surface,
                borderRadius,
                padding: spacing.md,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}>
                <h3 style={{ margin: '0 0 15px 0', color: '#1a4d8f', fontSize: '18px', fontWeight: '700' }}>
                  📊 Comparação: SAC vs PRICE
                </h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: spacing.md }}>
                  {/* SAC */}
                  <div style={{
                    padding: '15px',
                    background: 'linear-gradient(135deg, #f0f5ff 0%, #e6f0ff 100%)',
                    borderRadius,
                    border: '2px solid #1a4d8f'
                  }}>
                    <h4 style={{ margin: '0 0 10px 0', color: '#1a4d8f', fontSize: '16px', fontWeight: '700' }}>
                      SAC (Decrescente)
                    </h4>
                    <div style={{ fontSize: '13px', color: colors.textMain }}>
                      <p style={{ margin: '5px 0' }}>
                        <strong>1ª Parcela:</strong> {formatCurrency(resultado.sac.primeiraParcela)}
                      </p>
                      <p style={{ margin: '5px 0' }}>
                        <strong>Última:</strong> {formatCurrency(resultado.sac.ultimaParcela)}
                      </p>
                      <p style={{ margin: '5px 0' }}>
                        <strong>Total Juros:</strong> {formatCurrency(resultado.sac.totalJuros)}
                      </p>
                      <p style={{ margin: '5px 0' }}>
                        <strong>CET:</strong> {resultado.sac.cet.cetAnual.toFixed(2)}% a.a.
                      </p>
                    </div>
                  </div>

                  {/* PRICE */}
                  <div style={{
                    padding: '15px',
                    background: 'linear-gradient(135deg, #fff9f0 0%, #fff5e6 100%)',
                    borderRadius,
                    border: `2px solid ${colors.warning}`
                  }}>
                    <h4 style={{ margin: '0 0 10px 0', color: colors.warning, fontSize: '16px', fontWeight: '700' }}>
                      PRICE (Fixa)
                    </h4>
                    <div style={{ fontSize: '13px', color: colors.textMain }}>
                      <p style={{ margin: '5px 0' }}>
                        <strong>Parcela Fixa:</strong> {formatCurrency(resultado.price.primeiraParcela)}
                      </p>
                      <p style={{ margin: '5px 0' }}>
                        <strong>Todas iguais</strong>
                      </p>
                      <p style={{ margin: '5px 0' }}>
                        <strong>Total Juros:</strong> {formatCurrency(resultado.price.totalJuros)}
                      </p>
                      <p style={{ margin: '5px 0' }}>
                        <strong>CET:</strong> {resultado.price.cet.cetAnual.toFixed(2)}% a.a.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Economia */}
                <div style={{
                  padding: '15px',
                  background: resultado.economia.diferenca > 0
                    ? 'linear-gradient(135deg, #f0fff4 0%, #e6ffef 100%)'
                    : '#f9f9f9',
                  borderRadius,
                  border: `2px solid ${colors.success}`
                }}>
                  <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: colors.textSecondary }}>
                    💡 Economia escolhendo SAC
                  </p>
                  <p style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: colors.success }}>
                    {formatCurrency(resultado.economia.diferenca)}
                  </p>
                  <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: colors.textSecondary }}>
                    {resultado.economia.percentual.toFixed(1)}% menos juros que o PRICE
                  </p>
                </div>

                <button
                  onClick={() => {
                    setMostrarTabela(true);
                    setPaginaTabela(0);
                  }}
                  style={{
                    marginTop: '15px',
                    width: '100%',
                    padding: '12px',
                    background: `linear-gradient(135deg, #1a4d8f 0%, ${colors.primary} 100%)`,
                    color: colors.surface,
                    border: 'none',
                    borderRadius,
                    fontSize: '14px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  📋 Ver Tabela de Amortização Completa
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tabela de Amortização */}
        {renderTabela()}

        {/* Informações Adicionais */}
        {resultado && (
          <div style={{
            background: colors.surface,
            borderRadius,
            padding: spacing.md,
            marginTop: spacing.md,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#1a4d8f', fontSize: '18px', fontWeight: '700' }}>
              📋 Custos Adicionais (CET - Custo Efetivo Total)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px' }}>
              <div style={{ padding: '15px', background: '#f9f9f9', borderRadius }}>
                <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: colors.textSecondary }}>Seguro MIP</p>
                <p style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: colors.textMain }}>
                  {formatCurrency(resultado.sac.cet.seguroMIP)}
                </p>
              </div>
              <div style={{ padding: '15px', background: '#f9f9f9', borderRadius }}>
                <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: colors.textSecondary }}>Seguro Incêndio</p>
                <p style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: colors.textMain }}>
                  {formatCurrency(resultado.sac.cet.seguroIncendio)}
                </p>
              </div>
              <div style={{ padding: '15px', background: '#f9f9f9', borderRadius }}>
                <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: colors.textSecondary }}>Tarifas Bancárias</p>
                <p style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: colors.textMain }}>
                  {formatCurrency(resultado.sac.cet.tarifas)}
                </p>
              </div>
              <div style={{ padding: '15px', background: '#f0f5ff', borderRadius, border: '2px solid #1a4d8f' }}>
                <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: colors.textSecondary }}>Total Custos</p>
                <p style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#1a4d8f' }}>
                  {formatCurrency(resultado.sac.cet.custosTotal)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinancingSimulatorScreen;

