import React, { useState, useEffect } from 'react';
import { ChevronDown, TrendingUp, Building2, MapPin } from 'lucide-react';
import { API_URL } from '../../config/api.config';

/**
 * Componente de Análise de Mercado para Propriedades
 * Exibe análise completa, comparáveis e recomendações
 */
const MarketAnalysisReport = ({ propertyId, propertyData, onClose }) => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    summary: true,
    comparables: true,
    indicators: false,
    appreciation: false,
    competitive: false,
    recommendations: false,
  });

  useEffect(() => {
    loadAnalysis();
  }, [propertyId]);

  const loadAnalysis = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${API_URL}/market-analysis/${propertyId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Análise não encontrada');
      }

      const data = await response.json();
      setAnalysis(data.data);
    } catch (err) {
      setError(err.message);
      console.error('Erro ao carregar análise:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections({
      ...expandedSections,
      [section]: !expandedSections[section],
    });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const getMarketPosition = (position) => {
    const colors = {
      Premium: '#FFB800',
      'Mid-Range': '#2D7FD1',
      'Below Average': '#E74C3C',
    };
    return colors[position] || '#2D7FD1';
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Analisando mercado...</p>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div style={styles.errorContainer}>
        <h3>Erro ao carregar análise</h3>
        <p>{error || 'Análise não disponível'}</p>
        <button style={styles.button} onClick={loadAnalysis}>
          Tentar Novamente
        </button>
      </div>
    );
  }

  const market = analysis.marketAnalysis;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.titleSection}>
          <h2 style={styles.title}>📊 Análise de Mercado</h2>
          <p style={styles.subtitle}>{analysis.region} • {analysis.propertyType === 'new' ? '🆕 Imóvel Novo' : '♻️ Imóvel Usado'}</p>
        </div>
        <button style={styles.closeButton} onClick={onClose}>
          ✕
        </button>
      </div>

      {/* Resumo Executivo */}
      <section style={styles.section}>
        <button
          style={styles.sectionHeader}
          onClick={() => toggleSection('summary')}
        >
          <span>📌 RESUMO EXECUTIVO</span>
          <ChevronDown
            size={20}
            style={{
              transform: expandedSections.summary ? 'rotate(180deg)' : '',
              transition: 'transform 0.3s',
            }}
          />
        </button>
        {expandedSections.summary && (
          <div style={styles.sectionContent}>
            <p style={styles.executiveSummary}>
              {market.executiveSummary}
            </p>

            {/* Preço Sugerido */}
            <div style={styles.priceGrid}>
              <div style={styles.priceCard}>
                <label>Preço Sugerido</label>
                <p style={{ ...styles.priceValue, color: '#27AE60' }}>
                  {formatCurrency(market.suggestedPrice)}
                </p>
                <small>Price per m²: {formatCurrency(market.pricePerSqm)}</small>
              </div>

              <div style={styles.priceCard}>
                <label>Faixa de Preço</label>
                <p style={styles.rangeText}>
                  {formatCurrency(market.priceRange.min)} - {formatCurrency(market.priceRange.max)}
                </p>
                <small>Variação: ±10%</small>
              </div>

              <div style={styles.priceCard}>
                <label>Comparado à Região</label>
                <p style={styles.comparisonText}>
                  {market.pricePerSqm > market.regionAveragePricePerSqm ? '📈 Acima' : '📉 Abaixo'} da média
                </p>
                <small>Regional: {formatCurrency(market.regionAveragePricePerSqm)}/m²</small>
              </div>

              <div style={styles.priceCard}>
                <label>Confiança da Análise</label>
                <p style={{ ...styles.confidenceValue, color: '#3498DB' }}>
                  {Math.round(analysis.confidence)}%
                </p>
                <small>Baseado em comparáveis</small>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Propriedades Comparáveis */}
      <section style={styles.section}>
        <button
          style={styles.sectionHeader}
          onClick={() => toggleSection('comparables')}
        >
          <span>🏢 PROPRIEDADES COMPARÁVEIS ({market.comparables.length})</span>
          <ChevronDown
            size={20}
            style={{
              transform: expandedSections.comparables ? 'rotate(180deg)' : '',
              transition: 'transform 0.3s',
            }}
          />
        </button>
        {expandedSections.comparables && (
          <div style={styles.sectionContent}>
            <div style={styles.comparablesGrid}>
              {market.comparables.map((comp, idx) => (
                <div key={idx} style={styles.comparableCard}>
                  <div style={styles.comparableHeader}>
                    <span style={styles.comparableType}>
                      {comp.type === 'sold' ? '✅ VENDIDO' : '📋 À VENDA'}
                    </span>
                    <span style={styles.similarityBadge}>
                      {comp.similarity}% similar
                    </span>
                  </div>
                  <div style={styles.comparableBody}>
                    <p>
                      <strong>Preço:</strong> {formatCurrency(comp.type === 'sold' ? comp.soldPrice : comp.listedPrice)}
                    </p>
                    <p>
                      <strong>Preço/m²:</strong> {formatCurrency(comp.pricePerSqm)}
                    </p>
                    <p>
                      <strong>Dias no Mercado:</strong> {comp.daysOnMarket} dias
                    </p>
                    <p>
                      <strong>Distância:</strong> {comp.distanceKm.toFixed(1)} km
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Indicadores Econômicos */}
      <section style={styles.section}>
        <button
          style={styles.sectionHeader}
          onClick={() => toggleSection('indicators')}
        >
          <span>📈 INDICADORES ECONÔMICOS</span>
          <ChevronDown
            size={20}
            style={{
              transform: expandedSections.indicators ? 'rotate(180deg)' : '',
              transition: 'transform 0.3s',
            }}
          />
        </button>
        {expandedSections.indicators && (
          <div style={styles.sectionContent}>
            <div style={styles.indicatorsGrid}>
              <div style={styles.indicatorCard}>
                <p style={styles.indicatorLabel}>Crescimento Regional</p>
                <p style={styles.indicatorValue}>
                  {market.economicIndicators.regionGrowth}%
                </p>
                <div style={styles.progressBar}>
                  <div
                    style={{
                      ...styles.progressFill,
                      width: `${market.economicIndicators.regionGrowth}%`,
                      backgroundColor: '#27AE60',
                    }}
                  />
                </div>
              </div>

              <div style={styles.indicatorCard}>
                <p style={styles.indicatorLabel}>Taxa de Absorção</p>
                <p style={styles.indicatorValue}>
                  {market.economicIndicators.averageAbsorptionRate}%/mês
                </p>
                <small>Velocidade de vendas</small>
              </div>

              <div style={styles.indicatorCard}>
                <p style={styles.indicatorLabel}>Meses de Inventário</p>
                <p style={styles.indicatorValue}>
                  {market.economicIndicators.inventoryMonths}
                </p>
                <small>Estoque do mercado</small>
              </div>

              <div style={styles.indicatorCard}>
                <p style={styles.indicatorLabel}>Dias Médios no Mercado</p>
                <p style={styles.indicatorValue}>
                  {market.economicIndicators.daysOnMarketAverage}
                </p>
                <small>Tempo até venda</small>
              </div>

              <div style={styles.indicatorCard}>
                <p style={styles.indicatorLabel}>Valorização Anual</p>
                <p style={styles.indicatorValue}>
                  +{market.economicIndicators.priceAppreciationYearly}%
                </p>
                <small>Potencial de crescimento</small>
              </div>

              <div style={styles.indicatorCard}>
                <p style={styles.indicatorLabel}>Tendência</p>
                <p style={styles.indicatorValue}>📈 Altista</p>
                <small>Mercado em alta</small>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Fatores de Valorização */}
      <section style={styles.section}>
        <button
          style={styles.sectionHeader}
          onClick={() => toggleSection('appreciation')}
        >
          <span>⭐ FATORES DE VALORIZAÇÃO</span>
          <ChevronDown
            size={20}
            style={{
              transform: expandedSections.appreciation ? 'rotate(180deg)' : '',
              transition: 'transform 0.3s',
            }}
          />
        </button>
        {expandedSections.appreciation && (
          <div style={styles.sectionContent}>
            <div style={styles.scoresGrid}>
              <div style={styles.scoreCard}>
                <div style={styles.scoreHeader}>
                  <MapPin size={18} />
                  <span>Localização</span>
                </div>
                <div style={styles.scoreValue}>{market.appreciationFactors.locationScore}/100</div>
                <div style={styles.scoreBar}>
                  <div
                    style={{
                      ...styles.scoreFill,
                      width: `${market.appreciationFactors.locationScore}%`,
                    }}
                  />
                </div>
              </div>

              <div style={styles.scoreCard}>
                <div style={styles.scoreHeader}>
                  <span>Serviços Proximidade</span>
                </div>
                <div style={styles.scoreValue}>{market.appreciationFactors.proximityToServices}/100</div>
                <div style={styles.scoreBar}>
                  <div
                    style={{
                      ...styles.scoreFill,
                      width: `${market.appreciationFactors.proximityToServices}%`,
                    }}
                  />
                </div>
              </div>

              <div style={styles.scoreCard}>
                <div style={styles.scoreHeader}>
                  <span>Transporte Público</span>
                </div>
                <div style={styles.scoreValue}>{market.appreciationFactors.publicTransport}/100</div>
                <div style={styles.scoreBar}>
                  <div
                    style={{
                      ...styles.scoreFill,
                      width: `${market.appreciationFactors.publicTransport}%`,
                    }}
                  />
                </div>
              </div>

              <div style={styles.scoreCard}>
                <div style={styles.scoreHeader}>
                  <span>Educação & Escolas</span>
                </div>
                <div style={styles.scoreValue}>{market.appreciationFactors.schoolsAndEducation}/100</div>
                <div style={styles.scoreBar}>
                  <div
                    style={{
                      ...styles.scoreFill,
                      width: `${market.appreciationFactors.schoolsAndEducation}%`,
                    }}
                  />
                </div>
              </div>

              <div style={styles.scoreCard}>
                <div style={styles.scoreHeader}>
                  <span>Segurança</span>
                </div>
                <div style={styles.scoreValue}>{market.appreciationFactors.securityScore}/100</div>
                <div style={styles.scoreBar}>
                  <div
                    style={{
                      ...styles.scoreFill,
                      width: `${market.appreciationFactors.securityScore}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={styles.futureProjectsBox}>
              <strong>🔮 Impacto de Projetos Futuros:</strong>
              <p>{market.appreciationFactors.futureProjectsImpact}</p>
            </div>
          </div>
        )}
      </section>

      {/* Análise Competitiva */}
      <section style={styles.section}>
        <button
          style={styles.sectionHeader}
          onClick={() => toggleSection('competitive')}
        >
          <span>🎯 ANÁLISE COMPETITIVA</span>
          <ChevronDown
            size={20}
            style={{
              transform: expandedSections.competitive ? 'rotate(180deg)' : '',
              transition: 'transform 0.3s',
            }}
          />
        </button>
        {expandedSections.competitive && (
          <div style={styles.sectionContent}>
            <div style={styles.competitiveBox}>
              <div style={styles.positionBox}>
                <p style={styles.positionLabel}>Posicionamento no Mercado</p>
                <p
                  style={{
                    ...styles.positionValue,
                    color: getMarketPosition(
                      market.competitiveAnalysis.marketPosition
                    ),
                  }}
                >
                  {market.competitiveAnalysis.marketPosition}
                </p>
              </div>

              <div style={styles.competitorStats}>
                <div>
                  <p style={styles.statLabel}>Concorrentes Similares</p>
                  <p style={styles.statValue}>
                    {market.competitiveAnalysis.competitorCount}
                  </p>
                </div>
                <div>
                  <p style={styles.statLabel}>Preço Médio Concorrentes</p>
                  <p style={styles.statValue}>
                    {formatCurrency(market.competitiveAnalysis.competitorsAveragePrice)}
                  </p>
                </div>
              </div>
            </div>

            <div style={styles.advantagesBox}>
              <h4 style={styles.advantagesTitle}>✅ Vantagens Competitivas</h4>
              <ul style={styles.advantagesList}>
                {market.competitiveAnalysis.competitiveAdvantages.map(
                  (adv, idx) => (
                    <li key={idx} style={styles.advantageItem}>
                      {adv}
                    </li>
                  )
                )}
              </ul>
            </div>

            {market.competitiveAnalysis.weaknesses.length > 0 && (
              <div style={styles.weaknessesBox}>
                <h4 style={styles.weaknessesTitle}>⚠️ Pontos de Atenção</h4>
                <ul style={styles.weaknessesList}>
                  {market.competitiveAnalysis.weaknesses.map((weakness, idx) => (
                    <li key={idx} style={styles.weaknessItem}>
                      {weakness}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Recomendações */}
      <section style={styles.section}>
        <button
          style={styles.sectionHeader}
          onClick={() => toggleSection('recommendations')}
        >
          <span>💡 RECOMENDAÇÕES</span>
          <ChevronDown
            size={20}
            style={{
              transform: expandedSections.recommendations ? 'rotate(180deg)' : '',
              transition: 'transform 0.3s',
            }}
          />
        </button>
        {expandedSections.recommendations && (
          <div style={styles.sectionContent}>
            <div style={styles.recommendationsBox}>
              <h4>Para o Vendedor:</h4>
              <div
                style={styles.considerationsText}
                dangerouslySetInnerHTML={{
                  __html: market.sellerConsiderations.replace(/\n/g, '<br/>'),
                }}
              />
            </div>

            <div style={styles.actionItems}>
              <h4>Próximas Ações Recomendadas:</h4>
              <ul style={styles.actionList}>
                {market.recomendations.map((rec, idx) => (
                  <li key={idx} style={styles.actionItem}>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* Justificativa Completa */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <span>📄 JUSTIFICATIVA DE PREÇO</span>
        </div>
        <div style={styles.sectionContent}>
          <div
            style={styles.justificationText}
            dangerouslySetInnerHTML={{
              __html: market.justification
                .replace(/\n/g, '<br/>')
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
            }}
          />
        </div>
      </section>

      {/* Footer */}
      <div style={styles.footer}>
        <p>
          Análise gerada em {new Date(analysis.createdAt).toLocaleDateString('pt-BR')}
        </p>
        <button style={styles.button} onClick={() => window.print()}>
          🖨️ Imprimir Relatório
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    backgroundColor: '#F8F9FA',
    borderRadius: '8px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    borderBottom: '2px solid #003D82',
    paddingBottom: '15px',
  },
  titleSection: {
    flex: 1,
  },
  title: {
    margin: '0',
    fontSize: '28px',
    color: '#003D82',
    fontWeight: 'bold',
  },
  subtitle: {
    margin: '5px 0 0 0',
    color: '#666',
    fontSize: '14px',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#666',
  },
  section: {
    marginBottom: '20px',
    backgroundColor: '#fff',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
  },
  sectionHeader: {
    width: '100%',
    padding: '15px 20px',
    background: '#003D82',
    color: '#fff',
    border: 'none',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold',
  },
  sectionContent: {
    padding: '20px',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    gap: '20px',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #ddd',
    borderTop: '4px solid #003D82',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  errorContainer: {
    padding: '30px',
    backgroundColor: '#FEE',
    borderRadius: '8px',
    textAlign: 'center',
  },
  priceGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginTop: '20px',
  },
  priceCard: {
    padding: '15px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    borderLeft: '4px solid #003D82',
  },
  priceValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: '10px 0',
  },
  rangeText: {
    fontSize: '16px',
    fontWeight: 'bold',
    margin: '10px 0',
    color: '#2D7FD1',
  },
  comparisonText: {
    fontSize: '16px',
    fontWeight: 'bold',
    margin: '10px 0',
    color: '#666',
  },
  confidenceValue: {
    fontSize: '20px',
    fontWeight: 'bold',
    margin: '10px 0',
  },
  executiveSummary: {
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#333',
  },
  comparablesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '15px',
  },
  comparableCard: {
    padding: '15px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    border: '1px solid #ddd',
  },
  comparableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '10px',
    paddingBottom: '10px',
    borderBottom: '1px solid #eee',
  },
  comparableType: {
    fontSize: '12px',
    fontWeight: 'bold',
    padding: '4px 8px',
    borderRadius: '4px',
    backgroundColor: '#E8F4F8',
    color: '#003D82',
  },
  similarityBadge: {
    fontSize: '12px',
    color: '#666',
  },
  comparableBody: {
    fontSize: '13px',
    lineHeight: '1.6',
  },
  indicatorsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '15px',
  },
  indicatorCard: {
    padding: '15px',
    backgroundColor: '#f0f8ff',
    borderRadius: '8px',
    textAlign: 'center',
  },
  indicatorLabel: {
    fontSize: '12px',
    color: '#666',
    marginBottom: '5px',
  },
  indicatorValue: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#003D82',
    marginBottom: '10px',
  },
  progressBar: {
    width: '100%',
    height: '8px',
    backgroundColor: '#ddd',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#27AE60',
  },
  scoresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '15px',
  },
  scoreCard: {
    padding: '15px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
  },
  scoreHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '10px',
    fontSize: '13px',
    fontWeight: 'bold',
    color: '#333',
  },
  scoreValue: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#003D82',
    marginBottom: '8px',
  },
  scoreBar: {
    width: '100%',
    height: '6px',
    backgroundColor: '#ddd',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
    backgroundColor: '#2D7FD1',
  },
  futureProjectsBox: {
    marginTop: '15px',
    padding: '15px',
    backgroundColor: '#fff9e6',
    borderRadius: '8px',
    borderLeft: '4px solid #FFB800',
    fontSize: '13px',
    lineHeight: '1.6',
  },
  competitiveBox: {
    marginBottom: '20px',
    paddingBottom: '20px',
    borderBottom: '1px solid #eee',
  },
  positionBox: {
    padding: '15px',
    backgroundColor: '#f0f8ff',
    borderRadius: '8px',
    marginBottom: '15px',
    textAlign: 'center',
  },
  positionLabel: {
    fontSize: '12px',
    color: '#666',
    marginBottom: '5px',
  },
  positionValue: {
    fontSize: '24px',
    fontWeight: 'bold',
  },
  competitorStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '15px',
  },
  statLabel: {
    fontSize: '12px',
    color: '#666',
    marginBottom: '5px',
  },
  statValue: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#003D82',
  },
  advantagesBox: {
    marginBottom: '15px',
    padding: '15px',
    backgroundColor: '#e8f5e9',
    borderRadius: '8px',
  },
  advantagesTitle: {
    margin: '0 0 10px 0',
    color: '#27AE60',
    fontSize: '14px',
  },
  advantagesList: {
    margin: '0',
    paddingLeft: '20px',
  },
  advantageItem: {
    marginBottom: '5px',
    fontSize: '13px',
    color: '#333',
  },
  weaknessesBox: {
    padding: '15px',
    backgroundColor: '#fff3e0',
    borderRadius: '8px',
  },
  weaknessesTitle: {
    margin: '0 0 10px 0',
    color: '#FF9800',
    fontSize: '14px',
  },
  weaknessesList: {
    margin: '0',
    paddingLeft: '20px',
  },
  weaknessItem: {
    marginBottom: '5px',
    fontSize: '13px',
    color: '#333',
  },
  recommendationsBox: {
    marginBottom: '20px',
    paddingBottom: '20px',
    borderBottom: '1px solid #eee',
  },
  considerationsText: {
    marginTop: '10px',
    padding: '15px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    fontSize: '13px',
    lineHeight: '1.6',
    color: '#333',
  },
  actionItems: {
    marginBottom: '20px',
  },
  actionList: {
    margin: '10px 0',
    paddingLeft: '20px',
  },
  actionItem: {
    marginBottom: '8px',
    fontSize: '13px',
    color: '#333',
  },
  justificationText: {
    fontSize: '13px',
    lineHeight: '1.7',
    color: '#333',
  },
  footer: {
    marginTop: '30px',
    padding: '20px',
    borderTop: '2px solid #ddd',
    textAlign: 'center',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  button: {
    padding: '10px 20px',
    backgroundColor: '#003D82',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold',
  },
};

export default MarketAnalysisReport;

